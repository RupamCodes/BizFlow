import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContactExperience } from '@/components/site/contact-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { getRestaurantEnquiryConfig } from '@/modules/enquiries/config';
import { parseEnquiryCategoryParam } from '@/modules/enquiries/schema';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantContactPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: TenantContactPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);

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
  };
}

export default async function TenantContactPage({
  params,
  searchParams,
}: TenantContactPageProps) {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);
  const enquiryConfig = getRestaurantEnquiryConfig(slug);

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
    <RestaurantShell content={content} activeNavKey="contact" publicDemo={false}>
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
