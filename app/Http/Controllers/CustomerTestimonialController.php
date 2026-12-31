<?php
namespace App\Http\Controllers;

use App\Models\Store;
use App\Models\StoreSetting;
use App\Services\BobbyTestimonials;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

final class CustomerTestimonialController extends Controller
{
    private function shop(): Store
    {
        $user = auth()->user();
        $owner = $user->type === 'company' ? $user->id : ($user->created_by ?: $user->id);
        return Store::where('slug','bobby-suthars-store')->where('user_id',$owner)->firstOrFail();
    }

    private static function pictures($row): array
    {
        return array_values(array_filter([$row->outfit_url,...json_decode($row->outfit_extra ?? '[]',true)]));
    }

    private function encodeImage($file, $field): string
    {
        $path = $file->getRealPath();
        [$w,$h] = getimagesize($path);
        $invalid = fn()=>\Illuminate\Validation\ValidationException::withMessages([$field=>'Choose a valid photo up to 16 megapixels.']);
        if ($w*$h > 16000000) throw $invalid();
        $src = @imagecreatefromstring(file_get_contents($path));
        if (!$src) throw $invalid();
        if ($file->getMimeType()==='image/jpeg' && function_exists('exif_read_data')) {
            $orientation = @exif_read_data($path)['Orientation'] ?? 1;
            $angle = [3=>180,6=>-90,8=>90][$orientation] ?? 0;
            if ($angle) $src=imagerotate($src,$angle,0);
        }
        $w=imagesx($src); $h=imagesy($src); $side=min($w,$h);
        $profile = $field === 'photo';
        $scale=min(1,1080/$w,1440/$h);
        $width=$profile?160:max(1,(int)round($w*$scale));
        $height=$profile?160:max(1,(int)round($h*$scale));
        $thumb=imagecreatetruecolor($width,$height);
        imagefill($thumb,0,0,imagecolorallocate($thumb,255,255,255));
        imagecopyresampled($thumb,$src,0,0,$profile?intdiv($w-$side,2):0,$profile?intdiv($h-$side,2):0,$width,$height,$profile?$side:$w,$profile?$side:$h);
        unset($src);
        ob_start();
        imagewebp($thumb,null,85);
        $bytes=ob_get_clean();
        if (!$bytes) throw $invalid();
        return 'data:image/webp;base64,'.base64_encode($bytes);
    }

    public function index()
    {
        $shop = $this->shop();
        $items = DB::table('customer_testimonials')->where('store_id',$shop->id)
            ->orderBy('sample')->orderByDesc('id')->get(['id','name','content','rating','enabled','sample','photo','outfit_url','outfit_extra'])
            ->each(function($row) {
                $row->gallery = self::pictures($row);
                $row->revision = hash('sha256',implode('|',$row->gallery));
                unset($row->outfit_extra);
                $row->enabled = (bool)$row->enabled;
                $row->sample = (bool)$row->sample;
                $row->rating = (int)$row->rating;
            });
        return Inertia::render('customer-testimonials/index', [
            'items'=>$items, 'editable'=>auth()->user()->can('edit-store-content'),
            'visible'=>(bool)BobbyTestimonials::settings(StoreSetting::getSettings($shop->id,'heritage'))['visible'],
        ]);
    }

    public function save(Request $request, ?int $id = null)
    {
        $shop = $this->shop();
        $data = $request->validate([
            'name'=>['required','string','max:100','regex:/\S/u'],
            'content'=>['required','string','regex:/\S/u', function ($attribute, $value, $fail) {
                if (is_string($value) && preg_match_all('/[^\s\x{FEFF}]+/u', $value) > 1000) {
                    $fail('Please limit the testimonial to 1,000 words.');
                }
            }],
            'rating'=>'required|integer|between:1,5',
            'enabled'=>'required|boolean',
        ]);
        $request->validate([
            'photo'=>'nullable|file|image|mimes:jpg,jpeg,png,webp|max:3072|dimensions:max_width=6000,max_height=6000',
            'outfit'=>'nullable|file|image|mimes:jpg,jpeg,png,webp|max:3072|dimensions:max_width=6000,max_height=6000',
            'layout'=>'sometimes|string|json|max:120',
            'uploads'=>'sometimes|array|max:6',
            'uploads.*'=>'required|file|image|mimes:jpg,jpeg,png,webp|max:3072|dimensions:max_width=6000,max_height=6000',
            'remove_outfit'=>'sometimes|boolean',
            'remove_photo'=>'sometimes|boolean',
        ]);
        foreach (['photo'=>'photo','outfit'=>'outfit_url'] as $field=>$column) {
            if ($request->hasFile($field)) {
                $file = $request->file($field);
                $data[$column]=$this->encodeImage($file,$field);
            } elseif ($request->boolean('remove_'.$field)) {
                $data[$column]=null;
            }
        }
        if ($request->has('layout')) {
            $fail = fn($msg)=>\Illuminate\Validation\ValidationException::withMessages(['uploads'=>$msg]);
            $layout = json_decode($request->input('layout'),true);
            if (!is_array($layout) || !array_is_list($layout) || count($layout)>6) throw $fail('Choose up to six photos.');
            $old=[];
            if ($id!==null) {
                $current=DB::table('customer_testimonials')->where('store_id',$shop->id)->where('id',$id)->first();
                abort_unless($current,404);
                $old=self::pictures($current);
                if ($request->input('revision')!==hash('sha256',implode('|',$old))) throw $fail('Photos changed. Refresh before editing.');
            }
            $files=$request->file('uploads',[]);
            $images=[];
            foreach($layout as $slot) {
                if ($slot===-1 && $files) {
                    $images[]=$this->encodeImage(array_shift($files),'uploads');
                } elseif (is_int($slot) && isset($old[$slot])) {
                    $images[]=$old[$slot];
                    unset($old[$slot]);
                } else throw $fail('Invalid photo selection. Please choose the photos again.');
            }
            if ($files) throw $fail('Check the selected photo count.');
            $data['outfit_url']=array_shift($images);
            $data['outfit_extra']=$images?json_encode($images,JSON_UNESCAPED_SLASHES):null;
        }
        $data['updated_at'] = now();
        if ($id === null) {
            DB::table('customer_testimonials')->insert($data + ['store_id'=>$shop->id,'created_at'=>now()]);
        } else {
            $row = DB::table('customer_testimonials')->where('store_id',$shop->id)->where('id',$id);
            abort_unless($row->exists(),404);
            $row->update($data);
        }
        return redirect('/customer-testimonials');
    }

    public function destroy(int $id)
    {
        abort_unless(DB::table('customer_testimonials')->where('store_id',$this->shop()->id)->where('id',$id)->delete(),404);
        return redirect('/customer-testimonials');
    }
}
