<?php
namespace App\Services;
use App\Models\{BusinessImportRecord,BusinessImportMapping};
class BusinessCatalogue {
 /** Published original products remain usable at the counter even when hidden online for missing images. */
 public static function importedPosIds(int $store):array {
  $sources=BusinessImportRecord::where('store_id',$store)->where('source_table','ec_products')->get()->filter(fn($r)=>($r->payload['status']??'')==='published'&&!($r->payload['is_variation']??false))->pluck('source_id');
  return BusinessImportMapping::where('store_id',$store)->where('source_table','ec_products')->where('target_table','products')->whereIn('source_id',$sources)->pluck('target_id')->map(fn($id)=>(int)$id)->all();
 }
}
