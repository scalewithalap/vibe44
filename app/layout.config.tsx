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
          width={120}
          height={32}
          priority
          loading="eager"
          className="dark:hidden object-contain mb-2"
          style={{ width: "auto", height: "auto" }}
        />
        <Image
          src="/logo-light.png"
          alt={config.app.name}
          width={120}
          height={32}
          priority
          loading="eager"
          className="hidden dark:block object-contain mb-2"
          style={{ width: "auto", height: "auto" }}
        />
      </>
    ),
  },
  links: [{ text: "← Back to App", url: "/", active: "none" }],
};
