import { defineDocs, defineConfig } from "fumadocs-mdx/config";
import { rehypeCode } from "fumadocs-core/mdx-plugins";
import remarkGfm from "remark-gfm";

export const docs = defineDocs({ dir: "content" });

export default defineConfig({
  mdxOptions: {
    rehypePlugins: [
      [rehypeCode, { themes: { light: "github-light", dark: "github-dark" } }],
    ],
    remarkPlugins: [remarkGfm],
  },
});
