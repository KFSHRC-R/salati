// Umm al-Qura prayer times. Pure function so it can be tested in Node (test/prayer-times.test.mjs).
// A = the adhan library. Checked against ummulqura.org.sa for 13 Saudi cities.
export function ummAlQura(A, lat, lng, date, ramadan) {
  const p = A.CalculationMethod.UmmAlQura();   // Fajr 18.5°, Isha 90 min after Maghrib
  if (ramadan) p.ishaInterval = 120;           // Isha 120 min after Maghrib in Ramadan
  p.rounding = 'none';
  const t = new A.PrayerTimes(new A.Coordinates(lat, lng), date, p);
  const up = d => new Date(Math.ceil(d.getTime() / 60000) * 60000);     // official table rounds prayers up
  const down = d => new Date(Math.floor(d.getTime() / 60000) * 60000);  // and sunrise down
  return { fajr: up(t.fajr), sunrise: down(t.sunrise), dhuhr: up(t.dhuhr), asr: up(t.asr), maghrib: up(t.maghrib), isha: up(t.isha) };
}
