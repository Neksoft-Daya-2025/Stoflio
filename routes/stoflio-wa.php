<?php
use Illuminate\Support\Facades\Route;
$waScope = static function () {
    $user = auth()->user();
    abort_unless($user && $user->is_enable_login && !$user->needsPlanSubscription(), 403);
    if (getSetting('emailVerification', false) && $user instanceof \Illuminate\Contracts\Auth\MustVerifyEmail) abort_unless($user->hasVerifiedEmail(),403);
    if ($user->isSuperAdmin()) return "platform-{$user->id}-{$user->id}";
    abort_unless($user->type === 'company',403);
    $id = (int) getCurrentStoreId($user);
    abort_unless($id && $user->stores()->whereKey($id)->exists(),403);
    return "store-{$id}-{$user->id}";
};
Route::get('/_wa_identity',static function () use ($waScope) {
    $scope=$waScope();
    abort_unless(str_starts_with(request()->server('WA_ORIGINAL_URI',''),"/wa-app/$scope/"),403);
    return response('',204,['X-Stoflio-Scope'=>$scope,'Cache-Control'=>'no-store']);
});
Route::get('/whatsapp',static function () use ($waScope) {
    return \Inertia\Inertia::render('integrations/whatsapp',['scope'=>$waScope()]);
})->middleware(['auth','verified','plan.access'])->name('stoflio.whatsapp');

Route::get('/whatsapp/customers/{scope}',static function(string $scope) use($waScope){
    abort_unless($waScope()===$scope && auth()->user()->type==='company',403);
    $store=(int)explode('-', $scope)[1];
    $query=\App\Models\Customer::where('store_id',$store);
    if(request()->boolean('chat')){
        $rows=$query->whereNotNull('phone')->whereRaw("phone REGEXP '[0-9]'")
            ->orderBy('first_name')->orderBy('last_name')->orderBy('id')
            ->get(['id','first_name','last_name','phone']);
        return response()->json(['customers'=>$rows->map(fn($c)=>[
            'id'=>$c->id,'name'=>trim($c->full_name) ?: 'Customer #'.$c->id,'phone'=>trim($c->phone)
        ])])->header('Cache-Control','private, no-store');
    }
    $search=trim(mb_substr((string)request('search',''),0,150));
    if ($search!=='') {
        $like='%'.addcslashes($search,'\\%_').'%';
        $query->where(fn($q)=>$q->whereRaw("concat_ws(' ',first_name,last_name) like ?",[$like])->orWhere('phone','like',$like)->orWhere('email','like',$like));
    }
    $sort=['profile_name'=>'first_name','phone_number'=>'phone','created_at'=>'created_at','email'=>'email'][request('sort','')]??'created_at';
    $rows=$query->orderBy($sort,request('order')==='asc'?'asc':'desc')->orderByDesc('id')
        ->paginate(20,['id','first_name','last_name','phone','email','created_at']);
    return response()->json(['total'=>$rows->total(),'contacts'=>$rows->getCollection()->map(fn($c)=>[
        'id'=>'customer-'.$c->id,'profile_name'=>trim($c->full_name) ?: 'Customer #'.$c->id,
        'phone_number'=>$c->phone??'','email'=>$c->email,'created_at'=>$c->created_at,
    ])])->header('Cache-Control','private, no-store');
})->middleware(['auth','verified','plan.access']);
