<script setup>
defineProps({ de: Boolean });
</script>
<template>
    <svg
        viewBox="0 0 390 408"
        role="img"
        :aria-label="de ? 'Mattschwarze SEC-Box, 1 von 1' : 'Matte black SEC box, 1 of 1'"
    >
        <defs>
            <linearGradient id="secfront" x2=".85" y2="1">
                <stop stop-color="#424340" />
                <stop offset=".48" stop-color="#252624" />
                <stop offset="1" stop-color="#161714" />
            </linearGradient>
            <linearGradient id="secside" x2=".9" y2=".25">
                <stop stop-color="#0b0c0a" />
                <stop offset="1" stop-color="#20211e" />
            </linearGradient>
            <linearGradient id="sectop">
                <stop stop-color="#666762" />
                <stop offset="1" stop-color="#363733" />
            </linearGradient>
            <linearGradient id="seclogo" x2=".7" y2="1">
                <stop stop-color="#666762" />
                <stop offset=".65" stop-color="#373835" />
                <stop offset="1" stop-color="#2b2c29" />
            </linearGradient>
            <filter id="secblur" x="-35%" y="-100%" width="180%" height="300%">
                <feGaussianBlur stdDeviation="10" />
            </filter>
            <pattern id="seccode" width="13" height="22" patternUnits="userSpaceOnUse">
                <path fill="#191a16" d="M0 0h1v22H0zm3 0h3v22H3zm5 0h2v22H8zm4 0h1v22h-1z" />
            </pattern>
            <text
                id="emboss"
                x="9"
                y="146"
                font-family="Arial"
                font-weight="900"
                font-size="90"
                letter-spacing="-7"
                textLength="171"
                lengthAdjust="spacingAndGlyphs"
            >
                SEC
            </text>
        </defs>
        <path d="M48 320L247 369 365 314 160 299Z" fill="#060605" opacity=".42" filter="url(#secblur)" />
        <path fill="url(#sectop)" d="M67 71L139 44L329 67L257 96Z" />
        <path fill="url(#secside)" d="M257 96L329 67V322L257 355Z" />
        <path fill="url(#secfront)" d="M67 71L257 96V355L67 329Z" />
        <path fill="none" stroke="#979891" stroke-width=".8" d="M67 71L257 96L329 67M257 96V355" opacity=".68" />
        <g transform="matrix(1 .133 0 1 67 71)" font-family="monospace">
            <text x="15" y="27" font-size="10" letter-spacing="2" fill="#dcddd7">ORIGINAL EDITION</text>
            <path d="M15 39H175" stroke="#82837e" stroke-width=".7" />
            <use href="#emboss" fill="#080907" y="2" x="1" />
            <use href="#emboss" fill="#91928e" y="-1" />
            <use href="#emboss" fill="url(#seclogo)" />
            <text x="14" y="169" fill="#d2d3cd" font-size="10.5" letter-spacing="1">STEFAN EIK CHRISTIANSEN</text>
            <g transform="translate(15 188)">
                <rect width="160" height="53" rx="2" style="fill: var(--label)" />
                <text x="8" y="16" fill="#171813" font-size="11">
                    {{ de ? 'PREIS AUF ANFRAGE' : 'PRICE ON REQUEST' }}
                </text>
                <rect x="8" y="23" width="70" height="22" fill="url(#seccode)" />
                <text
                    x="88"
                    y="42"
                    font-family="Arial"
                    font-size="21"
                    font-weight="bold"
                    letter-spacing="-.8"
                    fill="#171813"
                >
                    {{ de ? '1 von 1' : '1 of 1' }}
                </text>
            </g>
        </g>
        <g transform="matrix(1 -.42 0 1 267 110)" fill="#b9bab3">
            <path d="M0 0h48v1H0zm0 4h48v3H0zm0 6h48v1H0zm0 3h48v2H0zm0 4h48v4H0zm0 6h48v1H0z" />
            <text transform="translate(18 39) rotate(90)" font-family="monospace" font-size="12" letter-spacing="3">
                SEC-001
            </text>
        </g>
    </svg>
</template>
