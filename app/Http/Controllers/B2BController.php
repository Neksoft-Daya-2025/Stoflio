<?php

namespace App\Http\Controllers;

use App\Models\B2BOrder;
use App\Models\BusinessCustomerProfile;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Store;
use App\Models\StoreConfiguration;
use App\Support\B2BStore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class B2BController extends Controller
{
    private function customer(Store $store): Customer
    {
        $c = Auth::guard('customer')->user();
        abort_unless($c && $c->is_active && (int) $c->store_id === (int) $store->id, 401, 'Please sign in to this store.');

        return $c;
    }

    private function business(Request $r): array
    {
        $r->merge(['vat' => preg_replace('/\s+/', '', strtoupper((string) $r->input('vat')))]);

        return $r->validate(['company' => 'required|string|max:160', 'kvk' => ['required', 'regex:/^[0-9]{8}$/'], 'vat' => ['required', 'regex:/^[A-Z]{2}[A-Z0-9]{6,18}$/'], 'consent' => 'required|accepted', 'website' => 'nullable|string|max:0']);
    }

    private function snapshot(Customer $c): ?array
    {
        $p = BusinessCustomerProfile::where('customer_id', $c->id)->first();

        return $p ? ['first_name' => $c->first_name, 'last_name' => $c->last_name, 'email' => $c->email, 'phone' => $c->phone, 'company' => $p->company, 'kvk' => $p->kvk, 'vat' => $p->vat] : null;
    }

    public function page(Request $r, string $storeSlug)
    {
        $s = B2BStore::resolve($r, $storeSlug);
        $c = Auth::guard('customer')->user();
        $c = $c && $c->is_active && (int) $c->store_id === (int) $s->id ? $c : null;

        $products = Product::where('store_id', $s->id)->where('is_active', true);
        $productId = $r->integer('product');
        $product = $productId > 0 ? (clone $products)->find($productId, ['id', 'cover_image']) : null;

        return Inertia::render('store/b2b/Order', [
            'store' => $s->only(['id', 'name', 'slug']),
            'customer' => $c ? $c->only(['first_name', 'last_name', 'email', 'phone']) : null,
            'business' => $c ? $this->snapshot($c) : null,
            'image' => $product?->cover_image ?: $products->whereNotNull('cover_image')->value('cover_image'),
            'returnProductUrl' => $product ? "/{$s->slug}/product/{$product->id}" : null,
        ])->toResponse($r)->header('Cache-Control', 'private, no-store');
    }

    public function register(Request $r, string $storeSlug)
    {
        $s = B2BStore::resolve($r, $storeSlug);
        $business = $this->business($r);
        $d = $r->validate(['first_name' => 'required|string|max:120', 'last_name' => 'required|string|max:120', 'email' => ['required', 'email:rfc', 'max:254', Rule::unique('customers', 'email')->where('store_id', $s->id)], 'phone' => 'nullable|string|max:40', 'password' => 'required|string|min:10|max:128|confirmed']);
        $c = DB::transaction(function () use ($s, $d, $business) {
            $c = Customer::create(['store_id' => $s->id, 'first_name' => $d['first_name'], 'last_name' => $d['last_name'], 'email' => $d['email'], 'phone' => $d['phone'] ?? null, 'password' => $d['password'], 'is_active' => true]);
            BusinessCustomerProfile::create(['customer_id' => $c->id, 'company' => $business['company'], 'kvk' => $business['kvk'], 'vat' => $business['vat'], 'consented_at' => now()]);

            return $c;
        });
        Auth::guard('customer')->login($c);
        $r->session()->regenerate();

        return response()->json(['business' => $this->snapshot($c), 'message' => 'Business account created.', 'csrf_token' => csrf_token()], 201);
    }

    public function login(Request $r, string $storeSlug)
    {
        $s = B2BStore::resolve($r, $storeSlug);
        $d = $r->validate(['email' => 'required|email|max:254', 'password' => 'required|string|max:128']);
        $c = Customer::where('store_id', $s->id)->where('email', $d['email'])->where('is_active', true)->first();
        if (! $c || ! Hash::check($d['password'], $c->password)) {
            throw ValidationException::withMessages(['email' => 'The email or password is incorrect for this store.']);
        }
        Auth::guard('customer')->login($c);
        $r->session()->regenerate();

        return response()->json(['customer' => $c->only(['first_name', 'last_name', 'email', 'phone']), 'business' => $this->snapshot($c), 'csrf_token' => csrf_token()]);
    }

    public function profile(Request $r, string $storeSlug)
    {
        $s = B2BStore::resolve($r, $storeSlug);
        $c = $this->customer($s);
        $d = $this->business($r);
        $names = $r->validate(['first_name' => 'required|string|max:120', 'last_name' => 'required|string|max:120', 'phone' => 'nullable|string|max:40']);
        $c->update($names);
        BusinessCustomerProfile::updateOrCreate(['customer_id' => $c->id], ['company' => $d['company'], 'kvk' => $d['kvk'], 'vat' => $d['vat'], 'consented_at' => now()]);

        return response()->json(['business' => $this->snapshot($c), 'csrf_token' => csrf_token()]);
    }

    private function line(Store $s, array $input, bool $ordering): array
    {
        $p = Product::where('store_id', $s->id)->where('is_active', true)->findOrFail($input['product_id']);
        $selected = ProductEnquiryController::validatedOptions($p, $input['selected_options']);
        if ($ordering && $input['quantity'] > $p->stock) {
            throw ValidationException::withMessages(['items' => 'Insufficient availability for '.$p->name.'. Please enquire on WhatsApp.']);
        }
        if ($ordering && $selected) {
            $options = is_array($p->variant_options) ? $p->variant_options : json_decode($p->variant_options ?? '[]', true);
            $names = [mb_strtolower(implode(' - ', array_values($selected))), mb_strtolower(implode('-', array_values($selected)))];
            $option = collect($options ?: [])->first(fn ($o) => in_array(mb_strtolower($o['name'] ?? $o['variant'] ?? ''), $names, true));
            $stock = $option['stock'] ?? $option['quantity'] ?? null;
            if ($stock !== null && $input['quantity'] > (int) $stock) {
                throw ValidationException::withMessages(['items' => 'Insufficient stock for the selected options of '.$p->name.'.']);
            }
        }

        return ['product_id' => $p->id, 'product_name' => $p->name, 'product_url' => $s->enquiryProductUrl($p->id), 'selected_options' => $selected, 'quantity' => $input['quantity']];
    }

    public function whatsapp(Request $r, string $storeSlug)
    {
        $s = B2BStore::resolve($r, $storeSlug);
        $d = $r->validate(['product_id' => 'required|integer', 'quantity' => 'required|integer|min:1|max:1000', 'selected_options' => 'present|array|max:20', 'selected_options.*' => 'required|string|max:255']);
        $phone = B2BStore::phone(StoreConfiguration::getConfiguration($s->id));
        abort_unless($phone, 422, 'The store has not configured WhatsApp enquiries.');
        $line = $this->line($s, $d, false);
        $text = 'Hello '.$s->name.', I would like to enquire about:'."\n".$line['product_name']."\n".$line['product_url'];
        foreach ($line['selected_options'] as $name => $value) {
            $text .= "\n".$name.': '.$value;
        }$text .= "\nQuantity: ".$line['quantity'];

        return response()->json(['url' => 'https://wa.me/'.$phone.'?text='.rawurlencode($text)]);
    }

    public function submit(Request $r, string $storeSlug)
    {
        $s = B2BStore::resolve($r, $storeSlug);
        $c = $this->customer($s);
        $business = $this->snapshot($c);
        abort_unless($business, 422, 'Complete your business registration before placing an order.');
        $d = $r->validate(['request_key' => 'required|uuid', 'items' => 'required|array|min:1|max:50', 'items.*' => 'array:product_id,quantity,selected_options', 'items.*.product_id' => 'required|integer', 'items.*.quantity' => 'required|integer|min:1|max:1000', 'items.*.selected_options' => 'present|array|max:20', 'items.*.selected_options.*' => 'required|string|max:255', 'delivery' => 'required|array:address,postal_code,city,country', 'delivery.address' => 'required|string|max:255', 'delivery.postal_code' => 'required|string|max:20', 'delivery.city' => 'required|string|max:120', 'delivery.country' => ['required', 'regex:/^[A-Z]{2}$/'], 'notes' => 'nullable|string|max:2000', 'website' => 'nullable|string|max:0']);
        $order = DB::transaction(function () use ($s, $c, $business, $d) {
            Customer::whereKey($c->id)->lockForUpdate()->firstOrFail();
            $existing = B2BOrder::where('store_id', $s->id)->where('customer_id', $c->id)->where('request_key', $d['request_key'])->first();
            if ($existing) {
                return $existing;
            }
            $grouped = [];
            foreach ($d['items'] as $item) {
                $options = $item['selected_options'];
                ksort($options);
                $key = $item['product_id'].':'.json_encode($options);
                if (isset($grouped[$key])) {
                    $grouped[$key]['quantity'] += $item['quantity'];
                } else {
                    $grouped[$key] = $item;
                }
            }$lines = array_map(fn ($item) => $this->line($s, $item, true), array_values($grouped));
            foreach (collect($lines)->groupBy('product_id') as $product => $group) {
                $p = Product::findOrFail($product);
                if ($group->sum('quantity') > $p->stock) {
                    throw ValidationException::withMessages(['items' => 'Combined quantity exceeds availability for '.$p->name.'.']);
                }
            }

            return B2BOrder::create(['reference' => (string) Str::orderedUuid(), 'store_id' => $s->id, 'customer_id' => $c->id, 'request_key' => $d['request_key'], 'status' => 'pending', 'business' => $business, 'delivery' => $d['delivery'], 'items' => $lines, 'notes' => $d['notes'] ?? null]);
        });

        return response()->json(['reference' => $order->reference, 'message' => 'Your B2B order has been submitted. '.$s->name.' will confirm availability and terms.'], 201);
    }

    private function ownedStore(Request $r): Store
    {
        abort_unless($r->user()?->type === 'company', 403);

        return Store::where('user_id', $r->user()->id)->findOrFail(getCurrentStoreId($r->user()));
    }

    public function index(Request $r)
    {
        $s = $this->ownedStore($r);

        return Inertia::render('b2b-orders/index', ['orders' => B2BOrder::where('store_id', $s->id)->latest()->paginate(25)]);
    }

    public function status(Request $r, int $id)
    {
        $s = $this->ownedStore($r);
        $d = $r->validate(['status' => 'required|in:pending,accepted,declined']);
        B2BOrder::where('store_id',$s->id)->findOrFail($id)->update($d);

        return back()->with('success','B2B order status updated.');
    }
}
