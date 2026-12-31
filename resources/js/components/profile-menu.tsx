import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, LogOut, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getImageUrl } from '@/utils/image-helper';
import { useState, useEffect } from 'react';

export function ProfileMenu() {
  const { t } = useTranslation();
  const { auth } = usePage().props as any;
  const user = auth?.user;
  
  const handleLogout = () => {
    router.post(route('logout'));
  };

  const avatarPath = user?.avatar;
  const defaultAvatar = getImageUrl('/storage/media/avatars/avatar.png');
  const resolvedAvatar = avatarPath ? getImageUrl(avatarPath) : defaultAvatar;
  const [imgSrc, setImgSrc] = useState(resolvedAvatar);

  useEffect(() => {
    setImgSrc(resolvedAvatar);
  }, [resolvedAvatar]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2 h-12 rounded-lg px-2 cursor-pointer">
          <Avatar className="h-8 w-8 overflow-hidden rounded-full shrink-0">
            <AvatarImage
              src={imgSrc}
              alt={user?.name}
              className="object-cover"
              onLoadingStatusChange={(status) => {
                if (status === 'error' && imgSrc !== defaultAvatar) {
                  setImgSrc(defaultAvatar);
                }
              }}
              onError={() => {
                if (imgSrc !== defaultAvatar) {
                  setImgSrc(defaultAvatar);
                }
              }}
            />
            <AvatarFallback className="bg-transparent p-0">
              <img
                src={defaultAvatar}
                alt={user?.name || 'Avatar'}
                className="h-full w-full object-cover"
              />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col text-start leading-tight">
            <span className="text-sm font-medium hidden md:inline-block">{user?.name}</span>
            <span className="text-xs text-muted-foreground hidden md:inline-block">{user?.email}</span>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user?.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={route('profile')} className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              <span>{t("Profile")}</span>
            </Link>
          </DropdownMenuItem>
         
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <span>{t("Log out")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}