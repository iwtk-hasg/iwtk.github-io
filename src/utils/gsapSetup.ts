import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

gsap.config({
  force3D: true,
  nullTargetWarn: false,
});

export { gsap, ScrollTrigger };
