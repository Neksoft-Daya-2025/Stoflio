import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { type User } from '@/types';
import { getImageUrl } from '@/utils/image-helper';
import { useState, useEffect } from 'react';

export function UserInfo({
    user,
    showEmail = false,
    className = '',
    position,
}: {
    user: User;
    showEmail?: boolean;
    className?: string;
    position: 'left' | 'right';
}) {
    const avatarPath = user?.avatar;
    const defaultAvatar = getImageUrl('/storage/media/avatars/avatar.png');
    const resolvedAvatar = avatarPath ? getImageUrl(avatarPath) : defaultAvatar;
    const [imgSrc, setImgSrc] = useState(resolvedAvatar);

    useEffect(() => {
        setImgSrc(resolvedAvatar);
    }, [resolvedAvatar]);

    return (
        <div className={`flex items-center gap-2 w-full ${position === 'right' ? 'flex-row-reverse text-right' : ''}`}>
            <Avatar className="h-8 w-8 overflow-hidden rounded-full">
                <AvatarImage
                    src={imgSrc}
                    alt={user.name}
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
                        alt={user.name || 'Avatar'}
                        className="h-full w-full object-cover"
                    />
                </AvatarFallback>
            </Avatar>
            <div className={`grid flex-1 text-sm leading-tight ${className}`}>
                <span className="truncate font-medium">{user.name}</span>
                {showEmail && <span className="text-muted-foreground truncate text-xs">{user.email}</span>}
            </div>
        </div>
    );
}
