<?php
namespace App\Http\Controllers;
use App\Models\{BusinessDocument as Doc,Store};
use App\Services\BusinessContent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class StoreBusinessContentController extends ThemeController
{
    public function publicContent(Request $r)
    {
        $slug=$r->route('storeSlug');$s=$this->getStore($r,$slug);$type=$r->route('type');abort_unless(in_array($type,['faq','gallery','testimonial','brand','tag'],true),404);
        $docs=Doc::where('store_id',$s['id'])->where('type',$type)->get()->filter(fn($d)=>($d->payload['status']??'draft')==='published');$rows=[];
        foreach($docs as $d){$p=$d->payload;$image=BusinessContent::media($s['id'],$p['image']??$p['logo']??null);$row=['id'=>$d->id,'name'=>$p['question']??$p['name']??'','content'=>BusinessContent::html($p['answer']??$p['content']??$p['description']??''),'image'=>$image&&BusinessContent::safeUrl($image)?$image:null,'images'=>[]];
            if($type==='gallery'){foreach(Doc::where('store_id',$s['id'])->where('type','gallery-content')->get() as $meta)if((string)($meta->payload['reference_id']??'')===$d->external_id&&($meta->payload['status']??'published')==='published'){$images=$meta->payload['images']??[];if(is_string($images))$images=json_decode($images,true)??[];foreach($images as $im){$url=is_array($im)?($im['img']??$im['url']??''):$im;if(is_string($url)&&($canonical=BusinessContent::media($s['id'],$url)))$row['images'][]=$canonical;}}}$rows[]=$row;
        }
        return Inertia::render('store/enzo/EnzoContent',[...$this->getNavigationCounts($s['id']),'store'=>$s,'type'=>$type,'rows'=>$rows,'customPages'=>$this->getCustomPages($s['id'],$slug),'storeContent'=>\App\Models\StoreSetting::getSettings($s['id'],$s['theme']),...$this->getCommonData()]);
    }

    public function application(Request $r,BusinessContent $content)
    {
        $s=$this->getStore($r,$r->route('storeSlug'));$customer=Auth::guard('customer')->user();if(!$customer)return redirect('/'.$s['slug'].'/store-login');abort_unless((int)$customer->store_id===(int)$s['id'],403);$vendor=$content->vendorForCustomer($s['id'],$customer->id);
        if($r->isMethod('post')){$data=$r->validate(['name'=>'required|string|max:255','company'=>'required|string|max:255','email'=>'required|email|max:255','phone'=>'nullable|string|max:100','address'=>'required|string|max:1000','city'=>'required|string|max:255','zip_code'=>'required|string|max:100','country'=>'required|string|max:100','kvk_number'=>'required|string|max:100','tax_id'=>'nullable|string|max:100','description'=>'nullable|string|max:5000']);$data['customer_id']=$customer->id;$data['status']='draft';$owner=Store::findOrFail($s['id'])->user_id;$vendor=$content->save($s['id'],$owner,'vendor',$vendor?->id,$data);$content->verifyVendor($s['id'],$owner,$vendor->id,'pending','Application submitted by customer #'.$customer->id);return back()->with('success','Application submitted for review.');}
        $fields=['name','company','email','phone','address','city','zip_code','country','kvk_number','tax_id','description','verification_status','verification_note'];return Inertia::render('store/enzo/EnzoVendorApplication',[...$this->getNavigationCounts($s['id']),'store'=>$s,'isLoggedIn'=>true,'storeContent'=>\App\Models\StoreSetting::getSettings($s['id'],$s['theme']),'application'=>array_intersect_key($vendor?->payload??[],array_flip($fields)),'customPages'=>$this->getCustomPages($s['id'],$s['slug'])]);
    }
}
