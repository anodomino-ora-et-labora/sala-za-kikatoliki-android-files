# Mass readings: calendar rules and sources

All Swahili texts come from mkatolikileo.com. Each entry in `www/readings.js`
keeps the address of its page.

## Rules
- Epiphany is on the Sunday from 2 to 8 January. The Baptism of the Lord is the next Sunday, or the next day when Epiphany falls on 7 or 8 January.
- 17 to 23 December have readings fixed by date (`advent/dates`).
- A saint's day is stored under `sanctoral_cycle` only when it has readings of its own. Other saints' days use the weekday readings.
- On an ordinary Sunday only solemnities, All Souls and feasts of the Lord replace the Sunday.
- St Joseph, the Annunciation, the Birth of John the Baptist and the Immaculate Conception move when they meet a greater day. See `getFixedFeastKey` in `www/script.js`.

## Easter Vigil and 9th Sunday
The site has no page for these, so they are put together from the same passages
printed on other days. The reference shown names only the verses that are present.

Still without Swahili text (the app shows the reference and asks the user to read it in the Bible):
- Easter Vigil: Bar 3:9-15, 32; 4:1-4, and the Gospel (A Mt 28:1-10, B Mk 16:1-7, C Lk 24:1-12)
- 9th Sunday A: Kum 11:18, 26-28, 32 (first needed 3 June 2035)
- 9th Sunday C: 1Fal 8:41-43 (first needed 3 June 2046)
- 9th Sunday B has no entry; it does not occur before 2057

## Check
Every day from 2027 to 2056 was compared with the General Roman Calendar (romcal).
