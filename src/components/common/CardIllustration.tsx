import React from 'react';

interface CardIllustrationProps {
  illustrationKey: string;
  size?: number;
  label?: string;
}

/**
 * Custom vector pastel illustrations for all 30 ROSE flashcards.
 * Self-contained SVGs guarantee zero broken external URLs, instant loading, and crisp printing on ROSE Cards.
 */
export const CardIllustration: React.FC<CardIllustrationProps> = ({
  illustrationKey,
  size = 160,
  label,
}) => {
  const renderArtwork = () => {
    switch (illustrationKey) {
      case 'family-mother':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FDECF2" />
            <circle cx="80" cy="64" r="34" fill="#4A3735" />
            <circle cx="108" cy="48" r="14" fill="#4A3735" />
            <path d="M40 144C40 112 58 98 80 98C102 98 120 112 120 144Z" fill="#E88EAE" />
            <circle cx="80" cy="68" r="24" fill="#FCD9BD" />
            <path d="M56 64C62 50 94 48 104 64C96 54 66 54 56 64Z" fill="#4A3735" />
            <circle cx="71" cy="69" r="2.8" fill="#3D2E2C" />
            <circle cx="89" cy="69" r="2.8" fill="#3D2E2C" />
            <circle cx="65" cy="75" r="4" fill="#F6A5B8" opacity="0.65" />
            <circle cx="95" cy="75" r="4" fill="#F6A5B8" opacity="0.65" />
            <path d="M73 78Q80 85 87 78" stroke="#8F4C5A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <rect x="60" y="114" width="40" height="24" rx="5" fill="#FFF7FA" stroke="#D46B90" strokeWidth="2.5" />
            <line x1="80" y1="114" x2="80" y2="138" stroke="#D46B90" strokeWidth="2" />
          </>
        );
      case 'family-father':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#E9F4FD" />
            <path d="M38 144C38 110 56 96 80 96C104 96 122 110 122 144Z" fill="#6DAEDB" />
            <polygon points="80,98 70,114 80,124 90,114" fill="#FFF" />
            <circle cx="80" cy="66" r="25" fill="#F9CEAE" />
            <path d="M55 62C56 42 70 36 82 36C96 36 106 44 105 62C96 50 66 50 55 62Z" fill="#3B3538" />
            <circle cx="71" cy="68" r="2.8" fill="#322C2F" />
            <circle cx="89" cy="68" r="2.8" fill="#322C2F" />
            <rect x="63" y="61" width="15" height="12" rx="4" fill="none" stroke="#4D667B" strokeWidth="2.2" />
            <rect x="82" y="61" width="15" height="12" rx="4" fill="none" stroke="#4D667B" strokeWidth="2.2" />
            <line x1="78" y1="67" x2="82" y2="67" stroke="#4D667B" strokeWidth="2.2" />
            <path d="M73 79Q80 85 87 79" stroke="#7A4C3E" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          </>
        );
      case 'family-sister':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF2F6" />
            <circle cx="52" cy="60" r="12" fill="#4B3837" />
            <circle cx="108" cy="60" r="12" fill="#4B3837" />
            <circle cx="57" cy="56" r="4" fill="#F4B8CC" />
            <circle cx="103" cy="56" r="4" fill="#F4B8CC" />
            <path d="M48 144C48 116 62 104 80 104C98 104 112 116 112 144Z" fill="#F7C97E" />
            <circle cx="80" cy="70" r="23" fill="#FDDCC2" />
            <path d="M57 67C60 47 100 47 103 67C92 58 68 58 57 67Z" fill="#4B3837" />
            <circle cx="71" cy="72" r="2.8" fill="#3D2E2C" />
            <circle cx="89" cy="72" r="2.8" fill="#3D2E2C" />
            <path d="M74 80Q80 86 86 80" stroke="#9B4D5D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M104 106L124 86L130 92L110 112Z" fill="#E88EAE" />
            <polygon points="104,106 100,116 110,112" fill="#51434A" />
          </>
        );
      case 'school-teacher':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EAF5EE" />
            <rect x="20" y="24" width="120" height="72" rx="10" fill="#4B7B65" stroke="#C59D6D" strokeWidth="5" />
            <text x="42" y="58" fill="#FFF" fontSize="16" fontWeight="700" fontFamily="Nunito, sans-serif">ABC</text>
            <text x="92" y="58" fill="#FFE6A7" fontSize="16" fontWeight="700">你好</text>
            <line x1="36" y1="74" x2="114" y2="74" stroke="#B7DEC8" strokeWidth="3" strokeLinecap="round" />
            <circle cx="80" cy="108" r="18" fill="#FCD9BD" />
            <path d="M62 105C64 90 96 90 98 105C90 98 70 98 62 105Z" fill="#4A3735" />
            <path d="M52 148C52 132 64 124 80 124C96 124 108 132 108 148Z" fill="#E88EAE" />
            <circle cx="74" cy="109" r="2.2" fill="#3D2E2C" />
            <circle cx="86" cy="109" r="2.2" fill="#3D2E2C" />
            <path d="M75 115Q80 119 85 115" stroke="#8F4C5A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </>
        );
      case 'school-book':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EAF4FD" />
            <path d="M26 52C44 44 64 46 80 56C96 46 116 44 134 52V120C116 112 96 114 80 124C64 114 44 112 26 120Z" fill="#FFFFFF" stroke="#5D9CC8" strokeWidth="4" strokeLinejoin="round" />
            <line x1="80" y1="56" x2="80" y2="124" stroke="#5D9CC8" strokeWidth="3.5" />
            <line x1="38" y1="72" x2="68" y2="72" stroke="#A9D5F2" strokeWidth="4" strokeLinecap="round" />
            <line x1="38" y1="86" x2="66" y2="86" stroke="#A9D5F2" strokeWidth="4" strokeLinecap="round" />
            <line x1="38" y1="100" x2="62" y2="100" stroke="#A9D5F2" strokeWidth="4" strokeLinecap="round" />
            <circle cx="107" cy="84" r="14" fill="#F9DCE6" />
            <path d="M107 74L110 81L117 81L111 85L113 92L107 88L101 92L103 85L97 81L104 81Z" fill="#E88EAE" />
          </>
        );
      case 'school-pencil':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF7E5" />
            <g transform="rotate(-35 80 80)">
              <rect x="64" y="28" width="32" height="82" rx="4" fill="#F8C85D" stroke="#B6852A" strokeWidth="3" />
              <line x1="74" y1="28" x2="74" y2="110" stroke="#E0A93E" strokeWidth="2.5" />
              <line x1="86" y1="28" x2="86" y2="110" stroke="#E0A93E" strokeWidth="2.5" />
              <rect x="64" y="18" width="32" height="14" rx="5" fill="#F4A2BA" stroke="#C56D89" strokeWidth="2.5" />
              <rect x="64" y="29" width="32" height="7" fill="#D4DEE7" />
              <polygon points="64,110 96,110 80,140" fill="#F6D5B0" stroke="#B6852A" strokeWidth="3" strokeLinejoin="round" />
              <polygon points="75,130 85,130 80,140" fill="#463E42" />
            </g>
          </>
        );
      case 'food-rice':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF4E8" />
            <path d="M40 84C42 54 60 44 80 44C100 44 118 54 120 84Z" fill="#FFFFFF" stroke="#E5D5C7" strokeWidth="3" />
            <path d="M34 82H126C124 114 106 128 80 128C54 128 36 114 34 82Z" fill="#77B9E4" stroke="#4D89B3" strokeWidth="3" />
            <rect x="62" y="126" width="36" height="9" rx="4" fill="#4D89B3" />
            <circle cx="64" cy="68" r="3" fill="#EADCD0" />
            <circle cx="80" cy="60" r="3" fill="#EADCD0" />
            <circle cx="96" cy="70" r="3" fill="#EADCD0" />
            <path d="M62 34Q66 26 62 18" stroke="#E8A99A" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M80 32Q84 24 80 16" stroke="#E8A99A" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M98 34Q102 26 98 18" stroke="#E8A99A" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );
      case 'food-noodles':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FEF3E6" />
            <path d="M32 82H128C124 116 106 130 80 130C54 130 36 116 32 82Z" fill="#E88EAE" stroke="#C16485" strokeWidth="3" />
            <path d="M44 82C48 68 62 66 72 74C82 64 96 66 104 74C112 68 118 72 120 82Z" fill="#F9D678" />
            <line x1="76" y1="74" x2="128" y2="34" stroke="#8C5B3C" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="88" y1="78" x2="136" y2="48" stroke="#8C5B3C" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M86 68C86 52 96 52 96 68" stroke="#F4BE49" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M96 66C96 48 106 48 106 66" stroke="#F4BE49" strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="62" cy="76" r="8" fill="#FFF" stroke="#E8B84B" strokeWidth="2.5" />
            <circle cx="62" cy="76" r="3.5" fill="#F5A623" />
          </>
        );
      case 'food-milk':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EAF6FF" />
            <polygon points="56,34 104,34 114,54 46,54" fill="#A9D5F2" stroke="#5A98C4" strokeWidth="3" strokeLinejoin="round" />
            <rect x="46" y="54" width="68" height="82" rx="8" fill="#FFFFFF" stroke="#5A98C4" strokeWidth="3" />
            <rect x="46" y="76" width="68" height="32" fill="#D8EDFA" />
            <text x="80" y="98" textAnchor="middle" fill="#34495A" fontSize="15" fontWeight="800" fontFamily="Nunito, sans-serif">MILK</text>
            <circle cx="80" cy="44" r="4" fill="#FFFFFF" />
          </>
        );
      case 'fruits-apple':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF0F3" />
            <path d="M80 46C60 36 36 52 38 82C40 114 62 134 80 128C98 134 120 114 122 82C124 52 100 36 80 46Z" fill="#EE6C7A" stroke="#C84B59" strokeWidth="3" />
            <path d="M80 46C80 34 86 26 94 24" stroke="#7A523B" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M82 36C96 26 112 30 112 42C100 46 88 44 82 36Z" fill="#77B982" />
            <ellipse cx="58" cy="70" rx="7" ry="13" transform="rotate(-18 58 70)" fill="#FFF" opacity="0.45" />
          </>
        );
      case 'fruits-banana':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFFBE8" />
            <path d="M36 96C56 122 106 118 124 64C128 52 120 42 114 44C106 76 74 96 42 84C34 81 30 89 36 96Z" fill="#FBE06B" stroke="#CFA52D" strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="114" y="38" width="10" height="10" rx="3" fill="#8C6239" />
            <path d="M58 98C78 102 102 90 114 68" stroke="#E6B938" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );
      case 'fruits-watermelon':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#ECF8F1" />
            <path d="M26 74A56 56 0 0 0 134 74Z" fill="#5EA873" stroke="#3D7C4F" strokeWidth="3" />
            <path d="M34 74A48 48 0 0 0 126 74Z" fill="#E6F4E8" />
            <path d="M40 74A42 42 0 0 0 120 74Z" fill="#F06F7F" />
            <ellipse cx="64" cy="90" rx="3" ry="5" fill="#3D2C2E" />
            <ellipse cx="80" cy="98" rx="3" ry="5" fill="#3D2C2E" />
            <ellipse cx="96" cy="90" rx="3" ry="5" fill="#3D2C2E" />
            <ellipse cx="72" cy="82" rx="2.5" ry="4" fill="#3D2C2E" />
            <ellipse cx="88" cy="82" rx="2.5" ry="4" fill="#3D2C2E" />
          </>
        );
      case 'animals-cat':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF3EE" />
            <polygon points="44,72 52,34 76,54" fill="#F4B284" stroke="#C58154" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="116,72 108,34 84,54" fill="#F4B284" stroke="#C58154" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="80" cy="84" r="38" fill="#F8C6A0" stroke="#C58154" strokeWidth="3" />
            <circle cx="66" cy="80" r="4" fill="#3D2E2C" />
            <circle cx="94" cy="80" r="4" fill="#3D2E2C" />
            <polygon points="76,88 84,88 80,93" fill="#E88EAE" />
            <path d="M72 96Q76 101 80 95Q84 101 88 96" stroke="#7A4F3A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <line x1="34" y1="84" x2="54" y2="86" stroke="#9E6E52" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="34" y1="94" x2="54" y2="92" stroke="#9E6E52" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="126" y1="84" x2="106" y2="86" stroke="#9E6E52" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="126" y1="94" x2="106" y2="92" stroke="#9E6E52" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'animals-dog':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FBF4EA" />
            <ellipse cx="42" cy="84" rx="14" ry="28" transform="rotate(14 42 84)" fill="#A9744F" />
            <ellipse cx="118" cy="84" rx="14" ry="28" transform="rotate(-14 118 84)" fill="#A9744F" />
            <circle cx="80" cy="82" r="36" fill="#E6BE94" stroke="#A9744F" strokeWidth="3" />
            <ellipse cx="80" cy="94" rx="18" ry="13" fill="#FFF7EE" />
            <circle cx="66" cy="76" r="4" fill="#3A2B24" />
            <circle cx="94" cy="76" r="4" fill="#3A2B24" />
            <ellipse cx="80" cy="88" rx="6" ry="4.5" fill="#3A2B24" />
            <path d="M74 97Q80 103 86 97" stroke="#734A31" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </>
        );
      case 'animals-bird':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EAF6FD" />
            <line x1="24" y1="118" x2="136" y2="106" stroke="#9E7352" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="80" cy="82" rx="34" ry="26" fill="#77B9E4" stroke="#4D89B3" strokeWidth="3" />
            <circle cx="102" cy="66" r="18" fill="#77B9E4" stroke="#4D89B3" strokeWidth="3" />
            <polygon points="118,62 134,68 118,74" fill="#F4B942" />
            <circle cx="107" cy="63" r="3" fill="#2A3A47" />
            <path d="M58 84C68 72 86 72 92 88C78 96 64 94 58 84Z" fill="#D8EDFA" />
            <polygon points="48,78 28,66 34,90" fill="#5D9CC8" />
            <line x1="74" y1="106" x2="72" y2="114" stroke="#D9982E" strokeWidth="3" />
            <line x1="88" y1="106" x2="88" y2="112" stroke="#D9982E" strokeWidth="3" />
          </>
        );
      case 'colors-red':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF0F2" />
            <rect x="44" y="48" width="72" height="78" rx="18" fill="#E85A6B" stroke="#BD3E4E" strokeWidth="3" />
            <path d="M62 48V38C62 30 98 30 98 38V48" fill="none" stroke="#BD3E4E" strokeWidth="5" strokeLinecap="round" />
            <rect x="56" y="84" width="48" height="28" rx="8" fill="#F57F8D" stroke="#BD3E4E" strokeWidth="2.5" />
            <line x1="66" y1="92" x2="94" y2="92" stroke="#FFF" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'colors-blue':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#D8EDFA" />
            <circle cx="118" cy="42" r="16" fill="#FCE27F" />
            <path d="M40 108H116C126 108 132 100 132 92C132 84 125 78 117 78C115 64 103 54 88 54C75 54 64 62 60 74C46 74 36 82 36 94C36 102 38 108 40 108Z" fill="#FFFFFF" stroke="#85BFE6" strokeWidth="3" />
            <circle cx="52" cy="48" r="10" fill="#77B9E4" opacity="0.5" />
          </>
        );
      case 'colors-yellow':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFFBE6" />
            <line x1="80" y1="94" x2="80" y2="140" stroke="#68A878" strokeWidth="6" strokeLinecap="round" />
            <path d="M80 120C64 120 56 112 56 104C68 104 76 110 80 120Z" fill="#7CC08E" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <ellipse
                key={deg}
                cx="80"
                cy="38"
                rx="8"
                ry="18"
                fill="#FAD44B"
                stroke="#DDA924"
                strokeWidth="1.5"
                transform={`rotate(${deg} 80 68)`}
              />
            ))}
            <circle cx="80" cy="68" r="18" fill="#7C5234" />
          </>
        );
      case 'numbers-three':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF5F8" />
            <text x="80" y="76" textAnchor="middle" fill="#D46B90" fontSize="54" fontWeight="900" fontFamily="Nunito, sans-serif">3</text>
            <rect x="44" y="96" width="16" height="42" rx="4" fill="#F07A8B" />
            <rect x="72" y="96" width="16" height="42" rx="4" fill="#77B9E4" />
            <rect x="100" y="96" width="16" height="42" rx="4" fill="#F8CA59" />
            <polygon points="44,96 60,96 52,84" fill="#F07A8B" />
            <polygon points="72,96 88,96 80,84" fill="#77B9E4" />
            <polygon points="100,96 116,96 108,84" fill="#F8CA59" />
          </>
        );
      case 'numbers-five':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF9E6" />
            <text x="80" y="74" textAnchor="middle" fill="#D28E27" fontSize="52" fontWeight="900" fontFamily="Nunito, sans-serif">5</text>
            {[32, 56, 80, 104, 128].map((x) => (
              <path
                key={x}
                d={`M${x} 96 L${x + 3.5} 104 L${x + 12} 105 L${x + 5.5} 110 L${x + 7.5} 118 L${x} 114 L${x - 7.5} 118 L${x - 5.5} 110 L${x - 12} 105 L${x - 3.5} 104 Z`}
                fill="#F8C64B"
                stroke="#D49B26"
                strokeWidth="1.5"
              />
            ))}
          </>
        );
      case 'numbers-ten':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#ECF5FD" />
            <circle cx="80" cy="76" r="46" fill="#FFFFFF" stroke="#77B9E4" strokeWidth="4" />
            <text x="80" y="93" textAnchor="middle" fill="#34495A" fontSize="48" fontWeight="900" fontFamily="Nunito, sans-serif">10</text>
            <text x="80" y="142" textAnchor="middle" fill="#4E98CA" fontSize="15" fontWeight="800">1 → 10 • 十</text>
          </>
        );
      case 'supermarket-price':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EAF7F2" />
            <rect x="46" y="42" width="44" height="86" rx="12" fill="#F9B866" stroke="#D18A36" strokeWidth="3" />
            <rect x="56" y="28" width="24" height="14" rx="4" fill="#5D9CC8" />
            <circle cx="68" cy="84" r="14" fill="#FFF7EB" />
            <path d="M92 64L126 64L136 80L126 96L92 96Z" fill="#FFFFFF" stroke="#539E7B" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="102" cy="80" r="3.5" fill="#539E7B" />
            <text x="118" y="85" textAnchor="middle" fill="#2C6E4F" fontSize="16" fontWeight="900">₫?</text>
          </>
        );
      case 'supermarket-basket':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EEF8F4" />
            <ellipse cx="64" cy="74" rx="18" ry="12" fill="#E8B274" stroke="#B57E42" strokeWidth="2.5" />
            <circle cx="96" cy="74" r="12" fill="#EE6C7A" />
            <path d="M30 78H130L118 126H42Z" fill="#77B9E4" stroke="#4D89B3" strokeWidth="3" strokeLinejoin="round" />
            <line x1="56" y1="88" x2="60" y2="116" stroke="#D8EDFA" strokeWidth="4" strokeLinecap="round" />
            <line x1="80" y1="88" x2="80" y2="116" stroke="#D8EDFA" strokeWidth="4" strokeLinecap="round" />
            <line x1="104" y1="88" x2="100" y2="116" stroke="#D8EDFA" strokeWidth="4" strokeLinecap="round" />
            <path d="M52 78L68 42H92L108 78" fill="none" stroke="#4D89B3" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'supermarket-pay':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF3F7" />
            <rect x="28" y="88" width="104" height="44" rx="10" fill="#F4B8CC" stroke="#C96B8C" strokeWidth="3" />
            <rect x="44" y="42" width="72" height="46" rx="8" fill="#FFFFFF" stroke="#C96B8C" strokeWidth="3" />
            <rect x="54" y="52" width="52" height="18" rx="4" fill="#D8EDFA" />
            <circle cx="58" cy="108" r="5" fill="#FFF" />
            <circle cx="74" cy="108" r="5" fill="#FFF" />
            <circle cx="90" cy="108" r="5" fill="#FFF" />
            <rect x="102" y="102" width="18" height="12" rx="4" fill="#77B982" />
          </>
        );
      case 'restaurant-menu':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF4EC" />
            <rect x="38" y="30" width="84" height="102" rx="12" fill="#FFFFFF" stroke="#D48B6A" strokeWidth="3.5" />
            <rect x="38" y="30" width="84" height="26" rx="10" fill="#F4B8CC" />
            <text x="80" y="48" textAnchor="middle" fill="#51434A" fontSize="13" fontWeight="900">MENU</text>
            <line x1="52" y1="74" x2="108" y2="74" stroke="#E8B8A2" strokeWidth="4" strokeLinecap="round" />
            <line x1="52" y1="92" x2="102" y2="92" stroke="#E8B8A2" strokeWidth="4" strokeLinecap="round" />
            <line x1="52" y1="110" x2="96" y2="110" stroke="#E8B8A2" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'restaurant-water':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EBF7FF" />
            <polygon points="48,38 112,38 102,126 58,126" fill="#FFFFFF" stroke="#5A98C4" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="52,66 108,66 100,122 60,122" fill="#A9D5F2" />
            <path d="M52 66Q66 60 80 66T108 66" stroke="#77B9E4" strokeWidth="3" fill="none" />
            <circle cx="70" cy="90" r="4" fill="#FFFFFF" opacity="0.8" />
            <circle cx="88" cy="104" r="3" fill="#FFFFFF" opacity="0.8" />
          </>
        );
      case 'restaurant-delicious':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF3EE" />
            <path d="M32 82H128C124 114 106 128 80 128C54 128 36 114 32 82Z" fill="#F6B26B" stroke="#C87E36" strokeWidth="3" />
            <ellipse cx="80" cy="82" rx="46" ry="12" fill="#FFE0A3" stroke="#C87E36" strokeWidth="2.5" />
            <circle cx="66" cy="82" r="5" fill="#77B982" />
            <circle cx="88" cy="84" r="5" fill="#EE6C7A" />
            <path d="M60 56Q64 46 60 36" stroke="#E88EAE" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M80 52Q84 42 80 32" stroke="#E88EAE" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M100 56Q104 46 100 36" stroke="#E88EAE" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        );
      case 'transport-bus':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EBF4FD" />
            <rect x="24" y="48" width="112" height="62" rx="14" fill="#F7C95A" stroke="#C6952B" strokeWidth="3" />
            <rect x="34" y="58" width="24" height="22" rx="5" fill="#D8EDFA" />
            <rect x="64" y="58" width="24" height="22" rx="5" fill="#D8EDFA" />
            <rect x="94" y="58" width="32" height="22" rx="5" fill="#D8EDFA" />
            <circle cx="48" cy="112" r="13" fill="#434C54" />
            <circle cx="48" cy="112" r="5" fill="#D8EDFA" />
            <circle cx="112" cy="112" r="13" fill="#434C54" />
            <circle cx="112" cy="112" r="5" fill="#D8EDFA" />
          </>
        );
      case 'transport-bicycle':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#FFF3F8" />
            <circle cx="46" cy="106" r="22" fill="none" stroke="#51434A" strokeWidth="4.5" />
            <circle cx="114" cy="106" r="22" fill="none" stroke="#51434A" strokeWidth="4.5" />
            <polyline points="46,106 72,72 104,72 114,106" fill="none" stroke="#E88EAE" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="72" y1="72" x2="80" y2="106" stroke="#E88EAE" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="46" y1="106" x2="80" y2="106" stroke="#E88EAE" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="64" y1="64" x2="80" y2="64" stroke="#51434A" strokeWidth="5" strokeLinecap="round" />
            <path d="M100 62H114L104 72" fill="none" stroke="#51434A" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'transport-train':
        return (
          <>
            <rect width="160" height="160" rx="28" fill="#EBF5FC" />
            <line x1="18" y1="126" x2="142" y2="126" stroke="#8CA4B8" strokeWidth="5" strokeLinecap="round" />
            <rect x="26" y="58" width="96" height="52" rx="12" fill="#77B9E4" stroke="#4583B0" strokeWidth="3" />
            <path d="M110 58H126C134 58 140 70 140 86V110H110Z" fill="#E88EAE" stroke="#C26486" strokeWidth="3" />
            <rect x="36" y="68" width="20" height="18" rx="4" fill="#FFFFFF" />
            <rect x="62" y="68" width="20" height="18" rx="4" fill="#FFFFFF" />
            <rect x="88" y="68" width="18" height="18" rx="4" fill="#FFFFFF" />
            <circle cx="48" cy="114" r="10" fill="#34495A" />
            <circle cx="84" cy="114" r="10" fill="#34495A" />
            <circle cx="122" cy="114" r="10" fill="#34495A" />
            <circle cx="124" cy="40" r="7" fill="#D8EDFA" />
            <circle cx="110" cy="30" r="10" fill="#D8EDFA" />
          </>
        );
      default:
        return (
          <>
            <rect width="160" height="160" rx="28" fill="var(--color-secondary)" />
            <circle cx="80" cy="80" r="36" fill="var(--color-primary)" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label={label || illustrationKey}
      style={{ borderRadius: 24, flexShrink: 0 }}
    >
      {renderArtwork()}
    </svg>
  );
};
