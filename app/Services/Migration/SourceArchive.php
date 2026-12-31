<?php
namespace App\Services\Migration;
use App\Models\{BusinessImportBatch,BusinessImportRecord};
use Illuminate\Support\Facades\DB;
class SourceArchive {
 public function import(int $storeId,string $path): BusinessImportBatch {
  $bytes=file_get_contents($path);$hash=hash('sha256',$bytes);$snapshot=json_decode(gzdecode($bytes),true,512,JSON_THROW_ON_ERROR);
  if(($snapshot['source']??null)!=='www.vickyfashionams.nl'||!isset($snapshot['tables']['ec_products'],$snapshot['tables']['ec_invoices']))throw new \RuntimeException('Unexpected source snapshot');
  return DB::transaction(function()use($storeId,$hash,$snapshot){
   $existing=BusinessImportBatch::where('store_id',$storeId)->where('snapshot_hash',$hash)->lockForUpdate()->first();if($existing)return $existing;
   $manifest=[];foreach($snapshot['tables'] as $table=>$data)$manifest[$table]=['rows'=>count($data['rows']),'schema'=>$data['schema'],'sha256'=>hash('sha256',json_encode($data['rows'],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES))];
   $batch=BusinessImportBatch::create(['store_id'=>$storeId,'source'=>$snapshot['source'],'snapshot_hash'=>$hash,'captured_at'=>$snapshot['captured_at'],'manifest'=>$manifest]);
   foreach($snapshot['tables'] as $table=>$data){$seen=[];foreach($data['rows'] as $row){$key=isset($row['id'])?(string)$row['id']:hash('sha256',json_encode($row));$seen[$key]=($seen[$key]??0)+1;if($seen[$key]>1)$key.='-'.$seen[$key];BusinessImportRecord::create(['store_id'=>$storeId,'batch_id'=>$batch->id,'source_table'=>$table,'source_id'=>$key,'payload'=>$row]);}}
   return $batch;
  });
 }
}
