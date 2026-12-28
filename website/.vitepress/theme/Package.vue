<script setup>
import { computed } from 'vue';
const props = defineProps({ name: String, serial: String, color: String });
const shadow = computed(() => 'shadow-' + props.serial);
</script>
<template>
    <svg viewBox="0 0 250 178" aria-hidden="true">
        <defs>
            <filter :id="shadow" x="-40%" y="-100%" width="180%" height="300%">
                <feGaussianBlur stdDeviation="5" />
            </filter>
        </defs>
        <ellipse cx="127" cy="152" rx="66" ry="8" opacity=".22" fill="#141510" :filter="'url(#' + shadow + ')'" />
        <g :fill="color" stroke="#161711" stroke-width="1.2" stroke-linejoin="round">
            <path d="M65 31L98 19 189 29 156 42Z" />
            <path d="M65 31L156 42V160L65 148Z" />
            <path d="M156 42L189 29V145L156 160Z" />
        </g>
        <path d="M156 42L189 29V145L156 160Z" fill="#121514" opacity=".24" />
        <path d="M65 31L98 19 189 29 156 42Z" fill="#fff" opacity=".32" />
        <g transform="matrix(.95 .12 0 1 65 31)" fill="#161711">
            <text x="8" y="20" font-family="Arial" font-weight="bold" letter-spacing="-.8" font-size="13">
                {{ name }}
            </text>
            <path d="M8 28H88" stroke="#161711" />
            <g stroke="#161711" fill="none" stroke-width="4" stroke-linejoin="round">
                <g v-if="serial === 'SEC-002'">
                    <path d="M15 49Q32 44 48 55Q64 44 81 49V91Q65 86 48 97Q31 86 15 91ZM48 55V97" />
                </g>
                <g v-if="serial === 'SEC-003'">
                    <ellipse cx="48" cy="72" rx="33" ry="27" />
                    <ellipse cx="48" cy="72" rx="15" ry="27" />
                    <path d="M15 72H81M21 57Q48 66 75 57M21 87Q48 78 75 87" />
                </g>
                <g v-if="serial === 'SEC-004'"><path d="M29 55L11 72L29 89M67 55L85 72L67 89M56 46L40 98" /></g>
            </g>
            <path d="M8 108h16m50 0h14" stroke="#161711" stroke-width="3" />
        </g>
        <g transform="matrix(1 -.42 0 1 163 47)" fill="#161711">
            <path d="M0 0h18v2H0zm0 4h18v1H0zm0 3h18v4H0zm0 6h18v2H0zm0 4h18v1H0zm0 3h18v3H0z" />
            <text transform="translate(5 29) rotate(90)" font-size="12" font-family="monospace">{{ serial }}</text>
        </g>
    </svg>
</template>
