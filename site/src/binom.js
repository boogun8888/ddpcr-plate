// 이항 구간 계산 (학습 장 계산기와 분석 연습 화면이 같이 쓴다)
// 이항분포 누적확률 P(X ≤ k) (로그 공간에서 더함)
function lgam(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, t = x + 5.5;
  t -= (x + 0.5) * Math.log(t);
  let s = 1.000000000190015;
  for (const ci of c) s += ci / ++y;
  return -t + Math.log(2.5066282746310005 * s / x);
}
// 정규화 불완전 베타함수 I_x(a, b) (연분수, Numerical Recipes betacf). 이항 누적확률과 같다: P(X ≥ k | n, p) = I_p(k, n − k + 1)
function betacf(a, b, x) {
  const FPMIN = 1e-300, qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 20000; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-13) break;
  }
  return h;
}
function ibeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log1p(-x));
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
}
// 정확 이항 95% 구간(Clopper–Pearson): 아래 = I⁻¹(a/2; k, n−k+1), 위 = I⁻¹(1−a/2; k+1, n−k). 반복 합산 없이 이분법으로 푼다
export function clopperPearson(k, n, a = 0.05) {
  const inv = (q, A, B) => { let lo = 0, hi = 1; for (let it = 0; it < 70; it++) { const m = (lo + hi) / 2; if (ibeta(m, A, B) < q) lo = m; else hi = m; } return (lo + hi) / 2; };
  const lower = k === 0 ? 0 : inv(a / 2, k, n - k + 1);
  const upper = k === n ? 1 : inv(1 - a / 2, k + 1, n - k);
  return [lower, upper];
}
