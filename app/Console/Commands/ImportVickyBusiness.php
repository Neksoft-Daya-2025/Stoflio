<?php
namespace App\Console\Commands;
use App\Models\Store;
use App\Services\Migration\{SourceArchive,NativeVickyImport};
use Illuminate\Console\Command;
class ImportVickyBusiness extends Command {
 protected $signature='migration:vicky {snapshot} {--products-map=} {--commit : Commit native records; without this option only the private archive is saved and native writes are rolled back}';
 protected $description='Preserve the full original source and reconcile native Vicky Fashion business imports';
 public function handle(SourceArchive $archive,NativeVickyImport $native):int {
  $store=Store::where('slug','vicky-fashion')->where('user_id',10)->findOrFail(9);
  if($store->user->email!=='vickyfashionamsterdam@hotmail.com')throw new \RuntimeException('Destination owner changed');
  $path=realpath($this->argument('snapshot'));if(!$path||!str_starts_with($path,'/home/stoflio/backups/'))throw new \RuntimeException('Snapshot must be in the private server backup directory');
  $batch=$archive->import($store->id,$path);$this->info('Private archive batch #'.$batch->id.' preserved.');
  $map=json_decode(file_get_contents($this->option('products-map')),true,512,JSON_THROW_ON_ERROR)['product_id_map'];$result=$native->run($store,$batch,$map,$this->option('commit'));$this->line(json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES));return self::SUCCESS;
 }
}
