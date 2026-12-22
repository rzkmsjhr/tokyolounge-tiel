import { config, fields, collection, singleton } from '@keystatic/core';
import { blogSingleton, postsCollection } from './src/lib/cms/blog-schema';

// Safe check for process.env in both browser and node environments
const getEnvVar = (key: string): string => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key]!;
  }
  try {
    return (import.meta as any).env?.[key] || '';
  } catch {
    return '';
  }
};

const storageMode = (getEnvVar('KEYSTATIC_STORAGE_KIND') as 'local' | 'github' | 'cloud') || 'local';
const repoOwner = getEnvVar('KEYSTATIC_REPO_OWNER');
const repoName = getEnvVar('KEYSTATIC_REPO_NAME');
const cloudProject = getEnvVar('KEYSTATIC_CLOUD_PROJECT');

/** Picks a photo that is already in the project. Add new ones to src/assets/images/. */
const photoField = (label: string) => fields.pathReference({ label, pattern: 'src/assets/images/*' });

const dayOptions = [
  { label: 'Maandag', value: 'monday' },
  { label: 'Dinsdag', value: 'tuesday' },
  { label: 'Woensdag', value: 'wednesday' },
  { label: 'Donderdag', value: 'thursday' },
  { label: 'Vrijdag', value: 'friday' },
  { label: 'Zaterdag', value: 'saturday' },
  { label: 'Zondag', value: 'sunday' },
] as const;

const timeField = (label: string) =>
  fields.text({
    label,
    validation: { pattern: { regex: /^$|^([01]\d|2[0-3]):[0-5]\d$/, message: 'Schrijf de tijd als 16:30, of laat leeg.' } },
  });

export default config({
  storage:
    storageMode === 'github' && repoOwner && repoName
      ? {
          kind: 'github',
          // Keystatic edits the repo's default branch: make `staging` the default
          // branch on GitHub (docs/AGENCY_STANDARDS.md). It has no branch setting.
          repo: `${repoOwner}/${repoName}` as `${string}/${string}`,
        }
      : storageMode === 'cloud'
      ? {
          kind: 'cloud',
        }
      : {
          kind: 'local',
        },
  ...(cloudProject ? { cloud: { project: cloudProject } } : {}),
  collections: {
    pages: collection({
      label: 'Pages',
      slugField: 'slug',
      path: 'src/content/pages/*',
      format: { data: 'json' },
      schema: {
        slug: fields.slug({ name: { label: 'Slug' } }),
        title: fields.text({ label: 'Page Title', validation: { isRequired: true } }),
        description: fields.text({ label: 'Meta Description', multiline: true }),
        seo: fields.object(
          {
            schemaType: fields.select({
              label: 'Page Type (structured data)',
              description: 'The schema.org type search engines see for this page.',
              options: [
                { label: 'Web Page', value: 'WebPage' },
                { label: 'About Page', value: 'AboutPage' },
                { label: 'Contact Page', value: 'ContactPage' },
                { label: 'Collection / Listing Page', value: 'CollectionPage' },
                { label: 'FAQ Page', value: 'FAQPage' },
              ],
              defaultValue: 'WebPage',
            }),
            ogImage: fields.text({
              label: 'Social Share Image',
              description: 'Path or URL of a 1200×630 image, e.g. /og/about.png. Leave empty to use the site default.',
            }),
            noindex: fields.checkbox({
              label: 'Hide from search engines',
              description: 'Adds noindex and leaves the page out of the sitemap and llms.txt.',
              defaultValue: false,
            }),
            faqs: fields.array(
              fields.object({
                question: fields.text({ label: 'Question' }),
                answer: fields.text({ label: 'Answer', multiline: true }),
              }),
              {
                label: 'FAQ structured data',
                description: 'Questions and answers that appear on this page. Output as FAQPage JSON-LD.',
                itemLabel: (props) => props.fields.question.value || 'Question',
              }
            ),
          },
          { label: 'SEO & Structured Data' }
        ),
        sections: fields.blocks(
          {
            hero: {
              label: 'Hero',
              schema: fields.object({
                title: fields.text({
                  label: 'Kop',
                  description: 'Eén of twee korte regels. Elke letter O wordt een stuk sushi.',
                  multiline: true,
                  validation: { isRequired: true },
                }),
                subtitle: fields.text({ label: 'Tekst onder de kop', multiline: true }),
                photo: photoField('Ronde foto'),
                photoAlt: fields.text({ label: 'Beschrijving van de foto' }),
                priceLabel: fields.text({ label: 'Tekst boven de prijs' }),
                price: fields.text({ label: 'Prijs' }),
              }),
            },
            ticker: {
              label: 'Strook met gerechten',
              schema: fields.object({
                items: fields.array(fields.text({ label: 'Gerecht' }), {
                  label: 'Gerechten',
                  itemLabel: (props) => props.value || 'Gerecht',
                }),
              }),
            },
            menuPanels: {
              label: 'Menu in vlakken',
              schema: fields.object({
                heading: fields.text({ label: 'Kop', validation: { isRequired: true } }),
                description: fields.text({ label: 'Tekst', multiline: true }),
                items: fields.array(
                  fields.object({
                    name: fields.text({ label: 'Naam (kort, wordt heel groot)' }),
                    japanese: fields.text({ label: 'Japanse naam (versiering)' }),
                    description: fields.text({ label: 'Tekst', multiline: true }),
                    dishes: fields.text({ label: 'Gerechten (één per regel)', multiline: true }),
                    photo: photoField('Foto'),
                    photoAlt: fields.text({ label: 'Beschrijving van de foto' }),
                    art: fields.select({
                      label: 'Tekening',
                      options: [
                        { label: 'Geen', value: '' },
                        { label: 'Nigiri', value: 'nigiri' },
                        { label: 'Tamago', value: 'tamago' },
                        { label: 'Gunkan', value: 'gunkan' },
                        { label: 'California roll', value: 'california' },
                        { label: 'Maki zalm', value: 'maki-zalm' },
                        { label: 'Maki komkommer', value: 'maki-komkommer' },
                        { label: 'Maki tonijn', value: 'maki-tonijn' },
                        { label: 'Yakitori', value: 'yakitori' },
                      ],
                      defaultValue: '',
                    }),
                    tone: fields.select({
                      label: 'Kleur',
                      options: [
                        { label: 'Roze', value: 'blossom' },
                        { label: 'Geel', value: 'tamago' },
                        { label: 'Rood', value: 'brand' },
                        { label: 'Zwart', value: 'inverse' },
                      ],
                      defaultValue: 'blossom',
                    }),
                  }),
                  { label: 'Vlakken', itemLabel: (props) => props.fields.name.value || 'Vlak' }
                ),
                menuLabel: fields.text({ label: 'Knop naar de menukaart' }),
                menuFile: fields.text({ label: 'Menukaart (pad)', description: 'Bijvoorbeeld /menu/menukaart-tokyo-lounge.jpg' }),
              }),
            },
            prices: {
              label: 'Prijzen',
              schema: fields.object({
                heading: fields.text({ label: 'Kop', validation: { isRequired: true } }),
                description: fields.text({ label: 'Tekst', multiline: true }),
                items: fields.array(
                  fields.object({
                    label: fields.text({ label: 'Voor wie' }),
                    detail: fields.text({ label: 'Dagen of leeftijd' }),
                    price: fields.text({ label: 'Prijs' }),
                  }),
                  {
                    label: 'Prijzen (van hoog naar laag)',
                    itemLabel: (props) => `${props.fields.price.value} ${props.fields.detail.value}`,
                  }
                ),
                note: fields.text({ label: 'Voorwaarden', multiline: true }),
              }),
            },
            giftCard: {
              label: 'Cadeaubon',
              schema: fields.object({
                heading: fields.text({ label: 'Kop', validation: { isRequired: true } }),
                description: fields.text({ label: 'Tekst', multiline: true }),
                note: fields.text({ label: 'Voorwaarden', multiline: true }),
                buttonLabel: fields.text({ label: 'Knop naar het contactformulier' }),
              }),
            },
            restaurant: {
              label: 'Het restaurant',
              schema: fields.object({
                heading: fields.text({ label: 'Kop', validation: { isRequired: true } }),
                description: fields.text({ label: 'Tekst', multiline: true }),
                photo: photoField('Grote foto'),
                photoAlt: fields.text({ label: 'Beschrijving grote foto' }),
                detailPhoto: photoField('Ronde foto'),
                detailPhotoAlt: fields.text({ label: 'Beschrijving ronde foto' }),
                thirdPhoto: photoField('Derde foto'),
                thirdPhotoAlt: fields.text({ label: 'Beschrijving derde foto' }),
              }),
            },
            gallery: {
              label: 'Impressie (foto\'s)',
              schema: fields.object({
                heading: fields.text({ label: 'Kop', validation: { isRequired: true } }),
                description: fields.text({ label: 'Tekst', multiline: true }),
                items: fields.array(
                  fields.object({
                    photo: photoField('Foto'),
                    photoAlt: fields.text({ label: 'Beschrijving van de foto' }),
                  }),
                  {
                    label: 'Foto\'s',
                    description: 'Met acht foto\'s is het raster precies vol. De 1e en 7e zijn groot, de 2e en 5e staand, de rest is rond.',
                    itemLabel: (props) => props.fields.photoAlt.value || 'Foto',
                  }
                ),
              }),
            },
            groups: {
              label: 'Groepen',
              schema: fields.object({
                figure: fields.text({ label: 'Groot getal' }),
                heading: fields.text({ label: 'Kop na het getal', validation: { isRequired: true } }),
                description: fields.text({ label: 'Tekst', multiline: true }),
                sliderLabel: fields.text({ label: 'Vraag bij de schuif' }),
                emailLabel: fields.text({ label: 'Tekst op de mailknop' }),
                photo: photoField('Foto'),
                photoAlt: fields.text({ label: 'Beschrijving van de foto' }),
              }),
            },
            takeaway: {
              label: 'Afhalen',
              schema: fields.object({
                heading: fields.text({ label: 'Kop', validation: { isRequired: true } }),
                description: fields.text({ label: 'Tekst', multiline: true }),
              }),
            },
            contact: {
              label: 'Contactformulier',
              schema: fields.object({
                heading: fields.text({ label: 'Kop', validation: { isRequired: true } }),
                description: fields.text({ label: 'Tekst', multiline: true }),
                giftNote: fields.text({ label: 'Uitleg bij een cadeaubon', multiline: true }),
                buttonLabel: fields.text({ label: 'Tekst op de knop' }),
              }),
            },
            visit: {
              label: 'Openingstijden en contact',
              schema: fields.object({
                heading: fields.text({
                  label: 'Kop',
                  description: 'De tijden en het adres zelf staan bij Restaurantgegevens.',
                  validation: { isRequired: true },
                }),
              }),
            },
            richText: {
              label: 'Tekstblok',
              schema: fields.object({
                title: fields.text({ label: 'Kop' }),
                body: fields.text({ label: 'Tekst', multiline: true }),
                layoutWidth: fields.select({
                  label: 'Breedte',
                  options: [
                    { label: 'Smal (leestekst)', value: 'prose' },
                    { label: 'Breed', value: 'wide' },
                    { label: 'Volle breedte', value: 'full' },
                  ],
                  defaultValue: 'prose',
                }),
              }),
            },
          },
          { label: 'Onderdelen van de pagina (sleep om te verplaatsen)' }
        ),
      },
    }),
    posts: postsCollection,
  },
  singletons: {
    siteSettings: singleton({
      label: 'Restaurantgegevens',
      path: 'src/content/settings/site',
      format: { data: 'json' },
      schema: {
        agencyName: fields.text({ label: 'Naam van het restaurant', defaultValue: 'Tokyo Lounge' }),
        tagline: fields.text({ label: 'Slogan' }),
        contactEmail: fields.text({ label: 'E-mailadres' }),
        contactPhone: fields.text({ label: 'Telefoon' }),
        location: fields.text({ label: 'Adres op één regel' }),
        street: fields.text({ label: 'Straat en huisnummer' }),
        postalCode: fields.text({ label: 'Postcode' }),
        city: fields.text({ label: 'Plaats' }),
        mapsUrl: fields.url({ label: 'Link naar Google Maps' }),
        reservationUrl: fields.url({
          label: 'Link voor reserveren (Hisight)',
          description: 'Alle knoppen "Reserveren" gebruiken deze link.',
        }),
        orderUrl: fields.url({
          label: 'Link voor online bestellen',
          description: 'Alle knoppen "Online bestellen" gebruiken deze link.',
        }),
        openingHours: fields.array(
          fields.object({
            day: fields.select({ label: 'Dag', options: dayOptions, defaultValue: 'monday' }),
            opens: timeField('Open vanaf (leeg = gesloten)'),
            closes: timeField('Open tot (leeg = gesloten)'),
          }),
          {
            label: 'Openingstijden',
            itemLabel: (props) => {
              const label = dayOptions.find((d) => d.value === props.fields.day.value)?.label ?? 'Dag';
              const { opens, closes } = props.fields;
              return `${label}: ${opens.value ? `${opens.value} tot ${closes.value}` : 'gesloten'}`;
            },
          }
        ),
        closedNote: fields.text({ label: 'Opmerking bij de gesloten dag' }),
        kitchenNote: fields.text({ label: 'Opmerking over de keuken' }),
        phoneNote: fields.text({ label: 'Opmerking over telefonisch contact' }),
        kvk: fields.text({ label: 'KvK-nummer' }),
        siteDescription: fields.text({
          label: 'Site Description',
          description: 'One or two sentences about the business. Used in llms.txt and Organization structured data.',
          multiline: true,
        }),
        defaultOgImage: fields.text({
          label: 'Default Social Share Image',
          description: 'Path or URL of a 1200×630 image used when a page has none, e.g. /og-image.png.',
        }),
        socialProfiles: fields.array(fields.url({ label: 'Profile URL' }), {
          label: 'Social Profiles',
          description: 'LinkedIn, Instagram, etc. Output as Organization sameAs links.',
          itemLabel: (props) => props.value || 'Profile',
        }),
      },
    }),
    redirects: singleton({
      label: 'Redirects',
      path: 'src/content/settings/redirects',
      format: { data: 'json' },
      schema: {
        rules: fields.array(
          fields.object({
            from: fields.text({
              label: 'From path',
              description: 'Old path starting with /, e.g. /old-services. Supports [param] and [...rest] patterns.',
              validation: { isRequired: true, pattern: { regex: /^\//, message: 'Must start with /' } },
            }),
            to: fields.text({
              label: 'To path or URL',
              description: 'New path (/services) or full URL.',
              validation: { isRequired: true },
            }),
            permanent: fields.checkbox({
              label: 'Permanent (301)',
              description: 'Uncheck for a temporary 302 redirect.',
              defaultValue: true,
            }),
          }),
          {
            label: 'Redirect rules',
            description: 'Applied on the next build/deploy.',
            itemLabel: (props) => `${props.fields.from.value || '?'} → ${props.fields.to.value || '?'}`,
          }
        ),
      },
    }),
    blog: blogSingleton,
    navigation: singleton({
      label: 'Header & Footer Navigation',
      path: 'src/content/settings/navigation',
      format: { data: 'json' },
      schema: {
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.text({ label: 'URL Path' }),
          }),
          {
            label: 'Header Links',
            itemLabel: (props) => props.fields.label.value || 'Link',
          }
        ),
        reserveLabel: fields.text({ label: 'Tekst op de reserveerknop', defaultValue: 'Reserveren' }),
        orderLabel: fields.text({ label: 'Tekst op de bestelknop', defaultValue: 'Online bestellen' }),
        footerTitle: fields.text({
          label: 'Afsluiter: grote woorden onderaan',
          description: 'Kort, het liefst met een O: elke O wordt een stuk sushi.',
          defaultValue: 'Tot zo!',
        }),
        footerText: fields.text({ label: 'Afsluiter: zin eronder' }),
        footerNotice: fields.text({ label: 'Tekst onderaan de pagina' }),
      },
    }),
  },
});
