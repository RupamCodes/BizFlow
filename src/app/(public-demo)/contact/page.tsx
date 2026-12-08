import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContactExperience } from '@/components/site/contact-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { getRestaurantEnquiryConfig } from '@/modules/enquiries/config';
import { parseEnquiryCategoryParam } from '@/modules/enquiries/schema';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface PublicDemoContactPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const PRODUCTION_URL = 'https://saffron.rupam.dev';

export async function generateMetadata(): Promise<Metadata> {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });

  if (!content) {
    return {
      title: 'Contact Not Found | BizFlow',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Contact & Private Enquiries — ${content.identity.name}`,
    description: `Send an enquiry or private dining request to ${content.identity.name} (${content.identity.establishedNote}).`,
    robots: content.identity.isDemo
      ? { index: false, follow: false, nocache: true }
      : undefined,
    openGraph: {
      title: `Contact & Private Enquiries — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Send an enquiry or private dining request to ${content.identity.name}. Interactive contact form with category selection.`,
      type: 'website',
      url: `${PRODUCTION_URL}/contact`,
      siteName: 'Saffron & Salt',
      images: [
        {
          url: content.hero.image.src,
          width: content.hero.image.width,
          height: content.hero.image.height,
          alt: content.hero.image.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Contact & Private Enquiries — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Send an enquiry or private dining request to ${content.identity.name}. Interactive contact form with category selection.`,
      images: [content.hero.image.src],
    },
    alternates: {
      canonical: `${PRODUCTION_URL}/contact`,
    },
  };
}

export default async function PublicDemoContactPage({
  searchParams,
}: PublicDemoContactPageProps) {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });
  const enquiryConfig = getRestaurantEnquiryConfig('saffron-and-salt');

  if (!content || !enquiryConfig) {
    notFound();
  }

  const now = new Date();
  const resolvedSearch = await searchParams;
  const parsedCategory = parseEnquiryCategoryParam(resolvedSearch.category);

  const supportingImage = {
    src: '/images/tenants/saffron-and-salt/detail-timber-library.jpg',
    alt: 'Teak wood paneling, mullioned French doors opening to courtyard greenery, and warm pendant light inside the Saffron and Salt private lounge',
    width: 1600,
    height: 1066,
    caption: 'Quiet teak lounge & semi-private dining alcove.',
  };

  return (
    <RestaurantShell content={content} activeNavKey="contact" publicDemo>
      <ContactExperience
        businessSlug={content.identity.slug}
        businessName={content.identity.name}
        neighborhood={content.identity.neighborhood}
        enquiryConfig={enquiryConfig}
        hours={content.visitAndReserve.hours}
        contact={content.visitAndReserve.contact}
        supportingImage={supportingImage}
        initialNowIso={now.toISOString()}
        initialCategory={parsedCategory.category}
        initialCategoryNotice={parsedCategory.wasInvalid}
      />
    </RestaurantShell>
  );
}
