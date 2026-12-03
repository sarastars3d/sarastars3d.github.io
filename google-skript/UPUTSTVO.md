# Sara stars – kako se katalog puni iz Google tabele

Sajt čita samo fajl `katalog/podaci.json` i slike iz `katalog/slike/`.
Te fajlove piše Google skript iz tabele „Sara stars – katalog". Tabela,
forma i originalne slike ostaju privatni u Google Drive-u. Na GitHub stižu
samo javna polja: naziv, cena, status, napomena, umanjene slike i boje na stanju.

## 1. GitHub token (jednom)

1. GitHub › tvoja slika gore desno › **Settings › Developer settings ›
   Personal access tokens › Fine-grained tokens › Generate new token**.
2. **Resource owner:** `sarastars3d`.
3. **Repository access:** Only select repositories › `sarastars3d.github.io`.
4. **Permissions › Repository permissions › Contents:** Read and write.
5. **Expiration:** najduže što GitHub dozvoli (zapiši datum – tada pravimo novi).
6. Ako GitHub kaže da organizacija mora da odobri token: organizacija
   `sarastars3d` › Settings › Personal access tokens › odobri ga.
7. Kopiraj token (vidi se samo jednom).

## 2. Skript u tabeli (jednom)

1. Otvori tabelu **Sara stars – katalog** › **Extensions › Apps Script**.
2. Obriši sve što piše u `Code.gs`, nalepi sadržaj fajla `google-skript/Code.gs`
   iz ovog repozitorijuma i klikni **Save**.
3. Vrati se u tabelu i osveži stranicu. Gore se pojavi meni **⭐ Sara stars**.
4. **⭐ Sara stars › Prvo podešavanje**. Google će tražiti dozvole: kod
   upozorenja „Google hasn't verified this app" klikni **Advanced › Go to …**
   (to je tvoj skript, ne tuđa aplikacija).
5. Nalepi GitHub token, pa upiši e-mail adrese (Sarinu i svoju).
6. Na kraju se pojave dva linka: za uređivanje forme i za Saru.

## 3. Pitanje za sliku (jednom)

Google skript ne može sam da doda pitanje za otpremanje fajla, pa:

1. Otvori link za uređivanje forme.
2. Dodaj pitanje tipa **File upload**, naziv tačno: `Slika`.
3. Uključi „Allow only specific file types" › Image; broj fajlova 1–3.

## 4. Za Saru

- Link za popunjavanje forme sačuvaj na njenom telefonu (npr. kao prečicu na
  početnom ekranu).
- Ako treba da menja cene ili da štiklira boje, podeli tabelu sa njenim
  nalogom kao **Editor**.

## Kako radi svakodnevno

- Sara pošalje formu › figurica je na sajtu za 1–2 minuta (ako slika još nije
  obrađena, pojavi se pri sledećoj proveri, za najviše 10 minuta).
- Izmene u tabeli (cena, napomena, kvačica „Prikaži na sajtu", kartica „Boje")
  stižu na sajt automatski za najviše 10 minuta.
- Da figurica nestane sa sajta: skini kvačicu „Prikaži na sajtu".
- Odmah objaviti: meni **⭐ Sara stars › Objavi katalog sada** (sa tatinog naloga).
