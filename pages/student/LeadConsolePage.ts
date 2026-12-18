import { Page, Locator, expect } from '@playwright/test';

export type LeadSummaryCard = 'Total' | 'Verified' | 'Cold' | 'Warm' | 'Hot';

export interface LeadRowData {
  name: string;
  enquiryId: string;
  email: string;
  phone: string;
  isPhoneVerified: boolean;
  location: string;
  program: string;
  specialization: string;
  source: string;
  type: string;
  stage: string;
  subStage: string;
  score: string;
  regDate: string;
}

export interface EditLeadFormData {
  name?: string;
  lastName?: string;
  email?: string;
  countryCode1?: string;
  mobile?: string;
  countryCode2?: string;
  altMobile?: string;
  course?: string;
  specialization?: string;
  specialization2?: string;
  state?: string;
  city?: string;
  counsellorSearch?: string;
}

export type LeadRowMenuAction =
  | 'View Details'
  | 'Edit Lead'
  | 'Change Stage'
  | 'Reassign Lead'
  | 'Add Event'
  | 'View Timeline';

export class LeadConsolePage {
  readonly page: Page;

  // Breadcrumb & Header
  readonly breadcrumbNav: Locator;
  readonly dashboardBreadcrumbLink: Locator;
  readonly leadsBreadcrumbLink: Locator;
  readonly leadConsoleBreadcrumbLink: Locator;
  readonly academicYearBadge: Locator;

  // Filters
  readonly programSelect: Locator;
  readonly specializationSelect: Locator;
  readonly statusSelect: Locator;
  readonly sourceSelect: Locator;
  readonly campaignSelect: Locator;
  readonly moreFiltersButton: Locator;

  // Action Toolbar
  readonly downloadButton: Locator;
  readonly communicateButton: Locator;
  readonly reassignLeadButton: Locator;
  readonly changeLeadStageButton: Locator;
  readonly searchInput: Locator;
  readonly addLeadButton: Locator;

  // Table
  readonly leadsTable: Locator;
  readonly selectAllCheckbox: Locator;
  readonly tableRows: Locator;

  constructor(page: Page) {
    this.page = page;

    // Breadcrumb & Header
    this.breadcrumbNav = page.getByRole('navigation', { name: 'Breadcrumb' });
    this.dashboardBreadcrumbLink = this.breadcrumbNav.getByText('Dashboard');
    this.leadsBreadcrumbLink = this.breadcrumbNav.getByRole('link', { name: 'Leads' });
    this.leadConsoleBreadcrumbLink = this.breadcrumbNav.getByRole('link', { name: 'Lead Console' });
    this.academicYearBadge = page.locator('nav div', { hasText: 'Academic Year :' });

    // Filters (Targeting by default disabled/first option text since <select> lacks name/id)
    this.programSelect =page.locator('select').filter({has: page.locator('option', { hasText: /^Program$/ }),});
    this.specializationSelect = page.locator('select').filter({ has: page.locator('option', { hasText: 'Specialization' }) });
    this.statusSelect = page.locator('select').filter({ has: page.locator('option', { hasText: 'Status' }) });
    this.sourceSelect = page.locator('select').filter({ has: page.locator('option', { hasText: 'All Sources' }) });
    this.campaignSelect = page.locator('select').filter({ has: page.locator('option', { hasText: 'All Campaigns' }) });
    this.moreFiltersButton = page.getByRole('button', { name: /More/i });

    // Action Toolbar
    this.downloadButton = page.getByRole('button', { name: /Download/i });
    this.communicateButton = page.getByRole('button', { name: /Communicate/i });
    this.reassignLeadButton = page.getByRole('button', { name: /Reassign Lead/i });
    this.changeLeadStageButton = page.getByRole('button', { name: /Change Lead Stage/i });
    this.searchInput = page.getByPlaceholder('Search...');
    this.addLeadButton = page.getByRole('button', { name: /Add Lead/i });

    // Table
    this.leadsTable = page.locator('app-lead-management table');
    this.selectAllCheckbox = this.leadsTable.locator('thead input[type="checkbox"]');
    this.tableRows = this.leadsTable.locator('tbody tr[id^="lead-row-"]');
  }

  // ==========================================
  // Navigation & Summary Cards
  // ==========================================

  async goto() {
    await this.page.goto('/lead'); // Update if the exact route differs
  }

  
  async gotoLeadManagement() {
    await this.page.goto('/lead/lead-management'); // Update if the exact route differs
  }

  async getSummaryCardCount(cardName: LeadSummaryCard): Promise<number> {
    const card = this.page
      .locator('app-lead-management .grid > div')
      .filter({ has: this.page.locator('p', { hasText: new RegExp(`^\\s*${cardName}\\s*$`) }) });
    const countText = await card.locator('p').nth(1).innerText();
    return parseInt(countText.trim(), 10);
  }

  // ==========================================
  // Row Options Menu (⋮) Actions
  // ==========================================

  getRowOptionsMenu(identifier?: string): Locator {
    if (identifier) {
      return this.getRow(identifier).locator('ul li button');
    }
    // Falls back to whichever row menu is currently open in the DOM
    return this.leadsTable.locator('tbody ul li button');
  }

  getRowMenuItem(action: LeadRowMenuAction, identifier?: string): Locator {
    return this.getRowOptionsMenu(identifier).filter({ hasText: action });
  }

  async clickRowMenuAction(identifier: string, action: LeadRowMenuAction) {
    await this.openRowOptionsMenu(identifier);
    const menuItem = this.getRowMenuItem(action, identifier);
    await menuItem.waitFor({ state: 'visible' });
    await menuItem.click();
  }

  // ==========================================
  // Filtering & Search Actions
  // ==========================================

  async filterByProgram(programValue: string) {
    await this.programSelect.locator('option', { hasText: 'Program' }).waitFor({ state: 'attached' });
  await this.programSelect.selectOption(programValue);
  }

  async filterBySpecialization(specializationValue: string) {
    await this.specializationSelect.selectOption({ value: specializationValue });
  }

  async filterByStatus(status: 'Verified' | 'Un Verified') {
    await this.statusSelect.selectOption({ label: status });
  }

  async filterBySource(source: 'Organic' | 'Publishers' | 'Offline' | 'Social' | 'Direct' | 'Telephony' | 'Campaign' | '') {
    await this.sourceSelect.selectOption({ value: source });
  }

  async filterByCampaignByLabel(campaignName: string) {
    await this.campaignSelect.selectOption({ label: campaignName });
  }

  async searchLead(query: string) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }

  // ==========================================
  // Edit Lead Modal
  // ==========================================
get editLeadModal(): Locator {
  return this.page
    .locator('div')
    .filter({ has: this.page.locator('h4', { hasText: /Edit Lead/i }) })
    .filter({ has: this.page.locator('input[formcontrolname="name"]') })
    .last();
}

  async editLeadDetails(data: EditLeadFormData, submit = true) {
    const modal = this.editLeadModal;
    await modal.waitFor({ state: 'visible' });

    if (data.name !== undefined) {
      await modal.locator('input[formcontrolname="name"]').fill(data.name);
    }
    if (data.lastName !== undefined) {
      await modal.locator('input[formcontrolname="lastName"]').fill(data.lastName);
    }
    if (data.email !== undefined) {
      await modal.locator('input[formcontrolname="email"]').fill(data.email);
    }
    if (data.countryCode1 !== undefined) {
      await modal.locator('select[formcontrolname="countryCode1"]').selectOption(data.countryCode1);
    }
    if (data.mobile !== undefined) {
      await modal.locator('input[formcontrolname="mobile"]').fill(data.mobile);
    }
    if (data.countryCode2 !== undefined) {
      await modal.locator('select[formcontrolname="countryCode2"]').selectOption(data.countryCode2);
    }
    if (data.altMobile !== undefined) {
      await modal.locator('input[formcontrolname="altMobile"]').fill(data.altMobile);
    }
    if (data.course !== undefined) {
      await modal.locator('select[formcontrolname="course"]').selectOption(data.course);
    }
    if (data.specialization !== undefined) {
      await modal.locator('select[formcontrolname="specialization"]').selectOption(data.specialization);
    }
    if (data.specialization2 !== undefined) {
      await modal.locator('select[formcontrolname="specialization2"]').selectOption(data.specialization2);
    }
    if (data.state !== undefined) {
      await modal.locator('select[formcontrolname="state"]').selectOption(data.state);
    }
    if (data.city !== undefined) {
      await modal.locator('select[formcontrolname="city"]').selectOption(data.city);
    }
    if (data.counsellorSearch !== undefined) {
      await modal
        .locator('.counsellor-dropdown-container input[placeholder*="Search counsellor"]')
        .fill(data.counsellorSearch);
    }

    if (submit) {
      await modal.getByRole('button', { name: /^Submit$/i }).click();
    }
  }

  async closeEditLeadModal() {
    await this.editLeadModal.locator('button:has(i.mdi-close)').first().click();
  }

  // ==========================================
  // Change Stage Modal
  // ==========================================

  get changeStageModal(): Locator {
    return this.page
      .locator('div')
      .filter({ has: this.page.locator('h4', { hasText: /^Change Stage$/ }) })
      .filter({ has: this.page.locator('p', { hasText: 'Update new lead stage' }) })
      .last();
  }

  async updateLeadStage(stageLabel: string, submit = true) {
    const modal = this.changeStageModal;
    await modal.waitFor({ state: 'visible' });
    await modal.locator('select').selectOption({ label: stageLabel });

    if (submit) {
      await modal.getByRole('button', { name: /^Submit$/i }).click();
    }
  }

  async cancelChangeStageModal() {
    await this.changeStageModal.getByRole('button', { name: /^Cancel$/i }).click();
  }

  // ==========================================
  // Reassign Lead Modal
  // ==========================================

  get reassignLeadModal(): Locator {
    return this.page
      .locator('div')
      .filter({ has: this.page.locator('h4', { hasText: /^Reassign Lead$/ }) })
      .filter({ has: this.page.locator('p', { hasText: 'Update new Counsellor' }) })
      .last();
  }

  async reassignLeadCounsellor(counsellorLabelOrValue: string, submit = true) {
    const modal = this.reassignLeadModal;
    await modal.waitFor({ state: 'visible' });
    const select = modal.locator('select');

    // Support selecting by visible counsellor name (e.g., "Sivateja Dwadasi") or exact option value
    const byLabelCount = await select.locator('option', { hasText: counsellorLabelOrValue }).count();
    if (byLabelCount > 0) {
      await select.selectOption({ label: counsellorLabelOrValue });
    } else {
      await select.selectOption(counsellorLabelOrValue);
    }

    if (submit) {
      const submitBtn = modal.getByRole('button', { name: /^Submit$/i });
      if ((await submitBtn.count()) > 0) {
        await submitBtn.click();
      }
    }
  }

  async closeReassignLeadModal() {
    await this.reassignLeadModal.locator('button:has(span.mdi-close)').first().click();
  }

  // ==========================================
  // Table Row Helpers & Actions
  // ==========================================

  /**
   * Locate a row by Lead ID (e.g., "1292"), Enquiry ID ("ENQ/SU/2026/000256"), Email, or Name
   */
  getRow(identifier: string): Locator {
    if (/^\d+$/.test(identifier)) {
      return this.leadsTable.locator(`tbody tr#lead-row-${identifier}`);
    }
    return this.tableRows.filter({ hasText: identifier }).first();
  }

  async selectRowCheckbox(identifier: string) {
    const row = this.getRow(identifier);
    await row.locator('input[type="checkbox"]').check();
  }

  async selectAllLeads() {
    await this.selectAllCheckbox.check();
  }

  async clickRowCommunicate(identifier: string) {
    const row = this.getRow(identifier);
    await row.locator('i[title="Communicate"]').click();
  }

  async openRowOptionsMenu(identifier: string) {
    const row = this.getRow(identifier);
    await row.locator('i.mdi-dots-vertical').click();
  }

  async waitForLeadsApiResponse(apiPathSubstring = '/lead') {
  await this.page.waitForResponse(
    (resp) => resp.url().includes(apiPathSubstring) && resp.status() === 200
  );
}

  /**
   * Extracts all structured data from a specific lead row for assertions
   */
  async getRowData(identifier: string): Promise<LeadRowData> {
    const row = this.getRow(identifier);
    const cells = row.locator('td');

    const nameCellDivs = cells.nth(1).locator('div');
    const contactCellDivs = cells.nth(2).locator('> div');
    const stageParagraphs = cells.nth(8).locator('p');

    return {
      name: (await nameCellDivs.nth(0).innerText()).trim(),
      enquiryId: (await nameCellDivs.nth(1).innerText()).trim(),
      email: (await contactCellDivs.nth(0).innerText()).trim(),
      phone: (await contactCellDivs.nth(1).locator('span').first().innerText()).trim(),
      isPhoneVerified: (await contactCellDivs.nth(1).locator('[title="Phone Verified"]').count()) > 0,
      location: (await cells.nth(3).innerText()).replace(/\n/g, ' ').trim(),
      program: (await cells.nth(4).innerText()).trim(),
      specialization: (await cells.nth(5).innerText()).replace(/\n/g, ' | ').trim(),
      source: (await cells.nth(6).innerText()).trim(),
      type: (await cells.nth(7).innerText()).trim(),
      stage: (await stageParagraphs.nth(0).innerText()).trim(),
      subStage: (await stageParagraphs.nth(1).innerText()).trim(),
      score: (await cells.nth(9).innerText()).trim(),
      regDate: (await cells.nth(10).innerText()).trim(),
    };
  }
}