import { onMounted, watch } from 'vue';
import { useData } from 'vitepress';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/geist-mono';
import './style.css';
import Layout from './Layout.vue';

export default {
    Layout,
    setup() {
        const { page } = useData();
        onMounted(async () => {
            if (!import.meta.env.PROD || location.origin !== 'https://checkout.uxcart.de') return;
            try {
                const moduleUrl = '/checkout-analytics.mjs';
                const { startTracking } = await import(/* @vite-ignore */ moduleUrl);
                const pageView = startTracking(window);
                if (pageView) watch(page, () => pageView(page.value.isNotFound), { immediate: true, flush: 'post' });
            } catch {
                return;
            }
        });
    },
};
