import { cn } from "@/lib/utils";
import ProfileImage from "./ProfileImage";

interface AvatarProps {
  initials: string;
  src?: string | null;
  alt?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export default function Avatar({
  initials,
  src,
  alt,
  className,
  size = "md",
}: AvatarProps) {
  if (src) {
    return (
      <ProfileImage
        src={src}
        alt={alt || initials}
        fallback={<Avatar initials={initials} alt={alt} className={className} size={size} />}
        className={cn(
          "shrink-0 rounded-full object-cover",
          sizeClasses[size],
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-[#ADB3DF] font-semibold text-[#080D69]",
        sizeClasses[size],
        className,
      )}
    >
      {initials}
    </div>
  );
}
