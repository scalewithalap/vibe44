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
          width={150}
          height={50}
          priority
          loading="eager"
          className="h-6 w-auto object-contain dark:hidden mb-2"
          style={{ width: "auto", height: "auto" }}
        />
        <Image
          src="/logo-light.png"
          alt={config.app.name}
          width={150}
          height={50}
          priority
          loading="eager"
          className="h-6 w-auto object-contain hidden dark:block mb-2"
          style={{ width: "auto", height: "auto" }}
        />
      </>
    ),
  },
  links: [{ text: "← Back to App", url: "/", active: "none" }],
};
