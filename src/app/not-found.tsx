import Link from "next/link";
import { NmtiWordmark } from "@/components/shared/NmtiLogo";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <NmtiWordmark className="h-10 w-auto opacity-80" />
      <p className="nmti-label mt-8">404 · 排期冲突</p>
      <h1 className="mt-4 font-display text-5xl font-black">
        这个页面已经下班了
      </h1>
      <p className="mt-4 text-cattle">
        它可能是离职了，也可能是被优化了。总之现在找不到它。
      </p>
      <Link href="/" className="nmti-btn-primary mt-8">
        回到首页
      </Link>
    </div>
  );
}