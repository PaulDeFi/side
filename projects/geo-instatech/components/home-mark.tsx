import Image from "next/image";
import Link from "next/link";
import mark from "@/app/apple-icon.png";

export function HomeMark() {
  return (
    <Link href="/" className="inline-flex rounded-2xl">
      <Image src={mark} alt="Qui est cité" width={40} height={40} priority />
    </Link>
  );
}
