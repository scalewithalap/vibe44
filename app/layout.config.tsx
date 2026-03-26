import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import Image from "next/image";
import { config } from "@/lib/config";

export const docsLayoutOptions: BaseLayoutProps = {
  nav: {
    title: (
      <>
        <Image
          src="/logo.png"
          alt={config.app.name}
          width={200}
          height={200}
          priority
          className="h-10 w-auto object-contain dark:hidden mb-4"
          style={{ width: "auto", height: "auto" }}
        />
        <Image
          src="/logo-white.png"
          alt={config.app.name}
          width={200}
          height={200}
          priority
          className="h-10 w-auto object-contain hidden dark:block mb-4"
          style={{ width: "auto", height: "auto" }}
        />
      </>
    ),
  },
  links: [{ text: "← Back to App", url: "/", active: "none" }],
};
