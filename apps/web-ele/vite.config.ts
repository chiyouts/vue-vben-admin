import { defineConfig, viteCssLayerPlugin } from '@vben/vite-config';

import AutoImport from 'unplugin-auto-import/vite';
import ElementPlus from 'unplugin-element-plus/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      plugins: [
        AutoImport({
          dirs: [
            'src/composables',
            'src/composables/**',
            'src/api',
            'src/api/**',
            'src/store',
            'src/locales',
          ],
          dts: 'src/auto-imports.d.ts',
          imports: ['vue', 'vue-router', '@vueuse/core'],
          resolvers: [ElementPlusResolver()],
          vueTemplate: true,
        }),
        Components({
          dts: 'src/components.d.ts',
          resolvers: [ElementPlusResolver()],
        }),
        // element-plus 的 css 包进 @layer el，使 Tailwind 工具类可覆盖组件样式
        viteCssLayerPlugin({ layerName: 'el', packageName: 'element-plus' }),
        ElementPlus({ format: 'esm' }),
      ],
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            target: 'http://localhost:5090',
            ws: true,
          },
        },
      },
    },
  };
});
