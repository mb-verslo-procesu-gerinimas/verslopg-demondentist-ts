const lithuanianLetters: Record<string, string> = {
  ą: 'a',
  č: 'c',
  ę: 'e',
  ė: 'e',
  į: 'i',
  š: 's',
  ų: 'u',
  ū: 'u',
  ž: 'z',
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const slugErrorMessage =
  'Tik mažosios raidės, skaičiai ir brūkšneliai. Spauskite „Generate“; nuorodą į kitą svetainę įrašykite atskirame lauke.'

export function isValidSlug(slug?: string | null): slug is string {
  return !!slug && slugPattern.test(slug)
}

// Used by Studio's "Generate" button so ą, č, ų etc. become a, c, u instead of being dropped.
export function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[ąčęėįšųūž]/g, (letter) => lithuanianLetters[letter])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
    .replace(/-+$/, '')
}
