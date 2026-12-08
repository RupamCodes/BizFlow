#!/usr/bin/env tsx
/**
 * Tenant Configuration Validation Script
 *
 * Usage:
 *   npm run tenant:validate
 *   npm run tenant:validate -- --slug saffron-and-salt
 *   npm run tenant:validate -- --all
 *
 * Validates all tenant configurations or a specific tenant.
 */

import { getTenantConfig, listTenantSlugs, validateConfigRegistry } from '../src/core/config/tenant-registry';
import { createValidationReport } from '../src/core/config/validate-config';
import { TENANT_REGISTRY } from '../src/core/config/tenant-registry';

interface CliOptions {
  slug?: string;
  all?: boolean;
  json?: boolean;
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  const parsed: CliOptions = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--all') {
      parsed.all = true;
    } else if (arg === '--json') {
      parsed.json = true;
    } else if (arg.startsWith('--slug=')) {
      parsed.slug = arg.split('=')[1];
    } else if (arg === '--slug' && args[i + 1]) {
      parsed.slug = args[i + 1];
      i++;
    }
  }

  return parsed;
}

function printValidationErrors(errors: Array<{ tenantSlug: string; field: string; message: string; code: string }>): void {
  for (const error of errors) {
    console.log(`  ❌ [${error.code}] ${error.field}: ${error.message}`);
  }
}

function printReport(report: ReturnType<typeof createValidationReport>): void {
  const { summary, details } = report;

  console.log('\n📊 Validation Summary');
  console.log('══════════════════════');
  console.log(`  Total tenants:   ${summary.total}`);
  console.log(`  ✅ Valid:        ${summary.valid}`);
  console.log(`  ❌ Invalid:      ${summary.invalid}`);
  console.log(`  ⚠️  Duplicates:   ${summary.duplicates}`);

  if (details.length > 0) {
    console.log('\n📋 Details');
    console.log('══════════');

    for (const detail of details) {
      const statusIcon = detail.status === 'valid' ? '✅' : detail.status === 'invalid' ? '❌' : '⚠️';
      console.log(`\n  ${statusIcon} ${detail.slug} (${detail.status})`);

      if (detail.errors && detail.errors.length > 0) {
        printValidationErrors(detail.errors);
      }
    }
  }
}

async function validateSpecificTenant(slug: string): Promise<boolean> {
  console.log(`\n🔍 Validating tenant: ${slug}\n`);

  const config = getTenantConfig(slug);
  if (!config) {
    console.log(`❌ Tenant "${slug}" not found or invalid.`);
    console.log(`Available tenants: ${listTenantSlugs().join(', ')}`);
    return false;
  }

  console.log(`✅ Tenant "${slug}" is valid`);
  console.log(`   Name: ${config.business.name}`);
  console.log(`   Category: ${config.business.category}`);
  console.log(`   Currency: ${config.business.currency}`);
  console.log(`   Features: ${Object.entries(config.features).filter(([,v]) => v).map(([k]) => k).join(', ')}`);
  console.log(`   Menu items: ${config.menu.items.length}`);
  console.log(`   Menu categories: ${config.menu.categories.length}`);

  // Additional validation
  const { invalid } = validateConfigRegistry({ [slug]: config } as any);
  if (invalid[slug] && invalid[slug].length > 0) {
    console.log('\n⚠️  Cross-field validation warnings:');
    printValidationErrors(invalid[slug]);
    return false;
  }

  return true;
}

async function validateAll(): Promise<boolean> {
  console.log('\n🔍 Validating all tenants...\n');

  const report = createValidationReport(TENANT_REGISTRY);

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printReport(report);
  }

  return report.summary.invalid === 0 && report.summary.duplicates === 0;
}

async function main(): Promise<void> {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║          BizFlow Tenant Configuration Validator              ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');

  const options = parseArgs();

  let success = true;

  if (options.slug) {
    success = await validateSpecificTenant(options.slug);
  } else if (options.all || Object.keys(TENANT_REGISTRY).length > 0) {
    success = await validateAll();
  } else {
    console.log('\nNo tenants found in registry.');
    success = false;
  }

  console.log('\n' + (success ? '✅ All validations passed!' : '❌ Validation failed!'));
  process.exit(success ? 0 : 1);
}

main().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});