<?php
namespace App\Http\Controllers;
use App\Models\BusinessDocument as Doc;
use App\Services\BusinessHold;
use Illuminate\Http\Request;
class BusinessHoldController extends BusinessDocumentController {
 public function holds(Request $r, BusinessHold $service)
 {
    $store = $this->store($r)->id;
    $drafts = Doc::where('store_id', $store)->where('type', 'hold')
        ->get()->filter(fn($doc) => ($doc->payload['status'] ?? '') === 'draft')
        ->sortByDesc(fn($doc) => $doc->payload['created_at'] ?? $doc->created_at->toDateTimeString());
    $ids = $drafts->filter(fn($doc) => empty($doc->payload['native_items']))
        ->map(fn($doc) => $doc->payload['customer_id'] ?? null)->filter()->unique();
    $mapped = \App\Models\BusinessImportMapping::where('store_id', $store)
        ->where('source_table', 'ec_customers')->whereIn('source_id', $ids)
        ->pluck('target_id', 'source_id');
    return response()->json($drafts->map(function ($doc) use ($service, $store, $mapped) {
        $p = $doc->payload;
        $id = $p['customer_id'] ?? null;
        $customer = !$id || $id === 'walk-in' ? 'walk-in'
            : (!empty($p['native_items']) ? $id : $mapped->get($id));
        $row = ['id'=>$doc->id, 'customer_id'=>$customer,
            'reference'=>$p['reference'] ?? $doc->external_id,
            'created_at'=>$p['created_at'] ?? $doc->created_at];
        try {
            $cart = $service->cart($store, $doc);
            $row['items'] = array_map(fn($item) => [
                'price'=>$item['price'], 'quantity'=>$item['quantity']
            ], $cart['items']);
            $row['extras'] = $cart['extras']; $row['sale_discount'] = $cart['sale_discount'];
            $row['discount_amount'] = $cart['discount_amount'];
        } catch (\Illuminate\Validation\ValidationException | \JsonException $e) {
            $row['unavailable'] = true;
        }
        return $row;
    })->values());
 }
 public function save(Request $r,BusinessHold $service){$s=$this->store($r);$d=$r->validate(['extras'=>'nullable|array:rate,note,export,invoice_date','extras.invoice_date'=>'nullable|date_format:Y-m-d','extras.export'=>'nullable|boolean','extras.rate'=>'nullable|numeric|between:0,100|decimal:0,2','extras.note'=>'nullable|string|max:500','sale_discount'=>'nullable|array:mode,value','sale_discount.mode'=>'required_with:sale_discount|in:amount,percent','sale_discount.value'=>'nullable|numeric|min:0|max:99999999.99','reference'=>'nullable|string|max:100','customer_id'=>'nullable','items'=>'required|array|min:1|max:100','items.*.productId'=>'required|integer','items.*.quantity'=>'required|integer|between:1,10000','items.*.variant'=>'nullable|array']);$hold=$service->save($s->id,$r->user()->id,$d);return response()->json(['id'=>$hold->id]);}
 public function recall(Request $r,int $id,BusinessHold $service){$s=$this->store($r);$d=$this->document($s,'hold',$id);abort_unless(($d->payload['status']??'')==='draft',422);return response()->json($service->cart($s->id,$d));}
}
