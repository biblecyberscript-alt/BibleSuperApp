W='#f4f1e6';I='#19252a'
body='M205 470C196 300 330 178 560 160C640 153 720 160 790 182C822 130 880 104 936 104C948 150 938 200 910 236C950 268 978 306 992 346L1046 352C1080 356 1100 380 1100 414V474C1100 508 1080 530 1046 534L994 540C966 598 920 644 862 676L852 762C850 780 838 790 820 790H738C720 790 710 780 706 764L696 724C632 734 560 734 496 722L486 764C482 780 472 790 454 790H372C354 790 342 780 340 762L330 672C256 628 210 560 205 470Z'
s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 845" width="1800" height="1268"><defs>
<radialGradient id="g" cx=".42" cy=".26" r=".85"><stop offset="0" stop-color="#fffdf4"/><stop offset=".55" stop-color="{W}"/><stop offset="1" stop-color="#cfc9b6"/></radialGradient>
<clipPath id="c"><path d="{body}"/></clipPath><filter id="b"><feGaussianBlur stdDeviation="26"/></filter><filter id="w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></defs>
<g filter="url(#w)" stroke-linecap="round" stroke-linejoin="round">
<path d="M212 420C160 430 120 400 128 356C136 318 184 314 194 346C202 374 168 392 142 376C112 358 108 312 134 284" fill="none" stroke="{I}" stroke-width="30"/><path d="M212 420C160 430 120 400 128 356C136 318 184 314 194 346C202 374 168 392 142 376C112 358 108 312 134 284" fill="none" stroke="{W}" stroke-width="14"/>
<path d="M452 690L442 762C440 776 430 784 416 784H398M770 700L778 770" fill="none"/>
<path d="{body}" fill="url(#g)"/>
<g clip-path="url(#c)"><path d="M190 560C300 760 800 800 1010 540L1040 860H180Z" fill="#b9b19a" opacity=".55" filter="url(#b)"/><path d="M790 182C770 230 780 280 830 300C880 292 910 262 922 226" fill="#ddd6c3" opacity=".8" filter="url(#b)"/></g>
<path d="{body}" fill="none" stroke="{I}" stroke-width="13"/>
<path d="M790 182C776 232 790 282 836 300C876 288 902 262 912 234" fill="none" stroke="{I}" stroke-width="10"/><path d="M822 196C818 226 826 250 846 262C866 250 890 214 900 160" fill="#e3b9a4" opacity=".75"/>
<path d="M992 346C1010 400 1010 486 994 540" fill="none" stroke="{I}" stroke-width="9"/>
<ellipse cx="1052" cy="418" rx="10" ry="18" fill="{I}"/><ellipse cx="1052" cy="472" rx="10" ry="18" fill="{I}"/>
<path d="M900 330C914 308 942 308 954 328" fill="none" stroke="{I}" stroke-width="12"/><circle cx="930" cy="352" r="15" fill="{I}"/><circle cx="935" cy="347" r="5" fill="#fff"/>
<path d="M930 560C952 562 972 552 984 534" fill="none" stroke="{I}" stroke-width="10"/><ellipse cx="884" cy="440" rx="44" ry="26" fill="#e3b9a4" opacity=".6"/>
<path d="M470 173C540 158 620 156 690 164" fill="none" stroke="{I}" stroke-width="20"/>
<path d="M330 672C360 690 400 706 440 712M862 676C830 694 790 708 752 716" fill="none" stroke="{I}" stroke-width="9"/>
<path d="M352 786V764M384 788V768M752 788V768M784 788V768" stroke="{I}" stroke-width="7"/>
<path d="M286 330C320 270 380 232 452 216" fill="none" stroke="#fff" stroke-width="18" opacity=".9"/><path d="M252 402C256 388 262 374 268 362" fill="none" stroke="#fff" stroke-width="18" opacity=".9"/>
</g></svg>'''
open('/tmp/w/n/pig.svg','w').write(s)
open('/tmp/w/n/pigb.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 845" width="1200" height="845"><defs><filter id="w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></defs><path filter="url(#w)" d="{body}" fill="#fff"/></svg>')
