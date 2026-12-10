// Runs against a fresh disposable DB, with payOS stubbed. Never creates a real payment link.
import 'reflect-metadata';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import cookieParser from 'cookie-parser';
import express from 'express';
import { hash } from 'argon2';
import { Types } from 'mongoose';
import {
  Browser,
  sleep,
} from '../../../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

try {
  process.loadEnvFile('.env');
} catch {}
const dbName = `nextcode_coupon_test_ui_${Date.now()}_${process.pid}`;
const sourceUri =
  process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/nextcode_db';
process.env.MONGODB_URI = sourceUri.replace(
  /^(mongodb(?:\+srv)?:\/\/[^/]+)(?:\/[^?]*)?(\?.*)?$/,
  (_, authority, query = '') => `${authority}/${dbName}${query}`,
);
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET = randomBytes(32).toString('hex');
const { AppModule } = await import('../../../dist/app.module.js');
const { PayosService } =
  await import('../../../dist/modules/orders/payos.service.js');
const { AuthService } = await import('../../../dist/modules/auth/auth.service.js');
const out = resolve('docs/report-work/20261208-chapter4-review/browser');
mkdirSync(out, { recursive: true });
let app, db, browser, qaPage;
const password = 'Coupon-QA-2026!';
const results = [];
let metricIndex=0;
async function waitFor(page, condition, description) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    if (await page.eval(condition)) return;
    await sleep(150);
  }
  throw new Error(`Timed out waiting for ${description}`);
}
try {
  app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  db = app.get(getConnectionToken());
  assert.equal(db.name, dbName);
  app.setGlobalPrefix('api/v1');
  app.use(cookieParser());
  // Delay one query only in this disposable QA server to exercise stale-search responses.
  app.use('/api/v1/manage/users', (req, _res, next) =>
    req.query.keyword === 'learner' ? setTimeout(next, 700) : next(),
  );
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const payos = app.get(PayosService);
  payos.createPaymentLink = async ({ orderCode, amount }) => ({
    paymentLinkId: `qa-${orderCode}`,
    checkoutUrl: 'https://example.test/pay',
    qrCode: 'qa-qr',
    qrImageUrl: '',
    bin: '970422',
    bankName: 'MB',
    accountNumber: '123',
    accountName: 'NEXTCODE QA',
    description: 'QA ONLY',
    amount,
  });
  payos.getPaymentLinkInfo = async () => null;
  payos.cancelPaymentLink = async () => {};
  const web = app.getHttpAdapter().getInstance();
  // QA-only bootstrap for a separate inspector browser; all data and accounts are disposable.
  web.get('/_qa/login', async (req, res) => {
    const next =
      typeof req.query.next === 'string' &&
      req.query.next.startsWith('/dashboard/coupons')
        ? req.query.next
        : '/dashboard/coupons';
    await db.model('RefreshToken').deleteMany({ userId: admin._id });
    const token = await app
      .get(AuthService)
      .generateRefreshToken(String(admin._id));
    const options = { httpOnly: true, sameSite: 'lax', path: '/' };
    res
      .cookie('refreshToken', token, options)
      .cookie(`refreshToken_${req.socket.localPort}`, token, options)
      .redirect(next);
  });
  web.use(express.static(resolve('client/dist')));
  web.use((req, res, next) =>
    req.path.startsWith('/api/')
      ? next()
      : res.sendFile(resolve('client/dist/index.html')),
  );
  await app.init();
  await app.listen(0, '127.0.0.1');
  const url = await app.getUrl();
  const users = db.model('User');
  const admin = await users.create({
    fullName: 'Quản trị NextCode',
    email: 'admin-coupons@example.test',
    passwordHash: await hash(password),
    role: 'ADMIN',
    status: 'ACTIVE',
  });
  const student = await users.create({
    fullName: 'Học viên NextCode',
    email: 'student-coupons@example.test',
    passwordHash: await hash(password),
    role: 'STUDENT',
    status: 'ACTIVE',
  });
  await users.insertMany(
    Array.from({ length: 25 }, (_, index) => ({
      fullName: `Học viên lớp Pro ${String(index + 1).padStart(2, '0')}`,
      email: `learner.${index + 1}@example.test`,
      passwordHash: student.passwordHash,
      role: 'STUDENT',
      status: 'ACTIVE',
    })),
  );
  const courseId = new Types.ObjectId();
  await db.model('Course').create({
    _id: courseId,
    title: 'Lập trình NestJS và Vue',
    description: 'Khóa học Pro dùng để kiểm tra ưu đãi',
    type: 'PRO',
    status: 'APPROVED',
    level: 'Người mới bắt đầu',
    price: 600000,
    discountPrice: 500000,
    instructorId: admin._id,
    chapters: [],
    targetAudience: '',
    learningOutcomes: [],
    requirements: '',
    categoryId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    totalLessons: 0,
    totalDuration: 0,
  });
  async function request(path, token, body, method = 'POST') {
    const response = await fetch(`${url}/api/v1${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    return { status: response.status, body: await response.json() };
  }
  const adminLogin = await request('/auth/login', null, {
    email: admin.email,
    password,
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.body.data.accessToken;
  const studentLogin = await request('/auth/login', null, {
    email: student.email,
    password,
  });
  assert.equal(studentLogin.status, 200);
  const studentToken = studentLogin.body.data.accessToken;
  assert.equal(
    (
      await request(
        '/manage/courses?type=PRO&limit=50',
        adminToken,
        undefined,
        'GET',
      )
    ).status,
    200,
  );
  assert.equal(
    (await request('/manage/coupons', null, undefined, 'GET')).status,
    401,
  );
  assert.equal(
    (await request('/manage/coupons', studentToken, undefined, 'GET')).status,
    403,
  );
  results.push('API authorization: guest 401, student 403, admin allowed');
  const payload = {
    name: 'Ưu đãi khai giảng NextCode',
    description: 'Giảm học phí khóa Pro trong đợt khai giảng.',
    discountType: 'PERCENT',
    discountValue: 20,
    maxDiscountAmount: 200000,
    minOrderAmount: 100000,
    startsAt: new Date(Date.now() - 60000).toISOString(),
    endsAt: new Date(Date.now() + 7 * 86400000).toISOString(),
    perUserLimit: 1,
    status: 'ACTIVE',
  };
  assert.equal(
    (
      await request('/manage/coupons', adminToken, {
        ...payload,
        discountValue: 101,
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request('/manage/coupons', adminToken, {
        ...payload,
        totalUsageLimit: 100,
      })
    ).status,
    400,
  );
  const created = await request('/manage/coupons', adminToken, payload);
  assert.equal(created.status, 201);
  const campaignId = created.body.data.id;
  assert.equal(
    (
      await request(
        `/manage/coupons/${campaignId}`,
        adminToken,
        { description: 'Giảm học phí khóa Pro trong đợt khai giảng.' },
        'PATCH',
      )
    ).status,
    200,
  );
  assert.equal(
    (
      await request(
        `/manage/coupons/${campaignId}`,
        adminToken,
        { perUserLimit: null },
        'PATCH',
      )
    ).status,
    400,
  );
  const codeResponse = await request(
    `/manage/coupons/${campaignId}/codes`,
    adminToken,
    { code: 'KHAIGIANG20', usageLimit: 100, isPublic: true },
  );
  assert.equal(codeResponse.status, 201);
  assert.equal(
    (
      await request(
        `/manage/coupons/codes/${codeResponse.body.data.id}`,
        studentToken,
        undefined,
        'DELETE',
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await request(
        `/manage/coupons/${campaignId}`,
        studentToken,
        undefined,
        'DELETE',
      )
    ).status,
    403,
  );
  assert.equal(
    (await request(`/manage/coupons/${campaignId}/restore`, studentToken))
      .status,
    403,
  );
  assert.equal(
    (
      await request(
        `/manage/coupons/codes/${codeResponse.body.data.id}/status`,
        adminToken,
        { status: 'DISABLED' },
        'PATCH',
      )
    ).status,
    200,
  );
  assert.equal(
    (
      await request('/orders/preview', studentToken, {
        courseId,
        couponCode: 'KHAIGIANG20',
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request(
        `/manage/coupons/codes/${codeResponse.body.data.id}/status`,
        adminToken,
        { status: 'ACTIVE' },
        'PATCH',
      )
    ).status,
    200,
  );
  const invalidDate = await request(
    `/manage/coupons/${campaignId}/codes`,
    adminToken,
    {
      code: 'INVALID-DATE',
      usageLimit: 1,
      endsAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    },
  );
  assert.equal(invalidDate.status, 400);
  assert.equal(
    (
      await request(
        `/manage/coupons/${campaignId}`,
        studentToken,
        undefined,
        'GET',
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await request('/orders/preview', studentToken, {
        courseId,
        couponCode: 'KHAIGIANG20',
      })
    ).body.data.finalAmount,
    400000,
  );
  results.push(
    'API validation, finite code creation, student checkout pricing passed',
  );
  browser = await Browser.launch();
  const page = await browser.newPage({ width: 1440, height: 900 });
  qaPage = page;
  await page.goto(`${url}/login`);
  await page.eval(
    ({ email, password }) => {
      for (const [id, value] of [
        ['login-email', email],
        ['login-password', password],
      ]) {
        const input = document.getElementById(id);
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      document.querySelector('form').requestSubmit();
    },
    { email: admin.email, password },
  );
  await sleep(1200);
  await page.goto(`${url}/dashboard/coupons`);
  await waitFor(
    page,
    () => document.querySelector('h1')?.textContent === 'Mã giảm giá',
    'campaign list',
  );
  assert.equal(
    await page.eval(() => document.querySelector('h1')?.textContent),
    'Mã giảm giá',
  );
  assert.equal(
    await page.eval(() =>
      document.body.innerText.includes('Ưu đãi khai giảng NextCode'),
    ),
    true,
  );
  for (const width of [1440, 768, 390]) {
    await page.setViewport({
      width,
      height: width === 390 ? 844 : 900,
      mobile: width === 390,
    });
    await sleep(150);
    assert.ok(
      await page.eval(
        (w) =>
          document.documentElement.scrollWidth <=
            document.documentElement.clientWidth &&
          document.documentElement.clientWidth <= w,
        width,
      ),
      `List overflows at ${width}`,
    );
    { const metrics = await page.eval(() => ({clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,innerWidth,screenWidth:screen.width})); writeFileSync(resolve(out, 'metrics-'+String(++metricIndex)+'.json'), JSON.stringify(metrics,null,2)); }
    await page.screenshot({
      path: `${out}/list-${width}.png`,
      format: 'png',
      fullPage: true,
    });
  }
  await page.setViewport({ width: 1440, height: 900 });
  await page.eval(() =>
    [...document.querySelectorAll('button')]
      .find((b) => b.textContent.includes('Tạo chương trình'))
      .click(),
  );
  await sleep(250);
  await waitFor(
    page,
    () =>
      document
        .querySelector('.campaign-form')
        ?.innerText.includes('Lập trình NestJS và Vue'),
    'course options',
  );
  assert.equal(
    await page.eval(
      () =>
        document.querySelector('.campaign-form [role="alert"]')?.textContent ??
        '',
    ),
    '',
  );
  assert.ok(
    await page.eval(() =>
      document
        .querySelector('.campaign-form')
        ?.innerText.includes('Lập trình NestJS và Vue'),
    ),
  );
  for (const width of [1440, 390]) {
    await page.setViewport({
      width,
      height: width === 390 ? 844 : 900,
      mobile: width === 390,
    });
    await sleep(400);
    { const metrics = await page.eval(() => ({clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,innerWidth,screenWidth:screen.width})); writeFileSync(resolve(out, 'metrics-'+String(++metricIndex)+'.json'), JSON.stringify(metrics,null,2)); }
    await page.screenshot({
      path: `${out}/form-${width}.png`,
      format: 'png',
      fullPage: true,
    });
  }
  await page.goto(`${url}/dashboard/coupons?campaign=${campaignId}`);
  await waitFor(
    page,
    () => document.body.innerText.includes('KHAIGIANG20'),
    'campaign detail',
  );
  assert.equal(
    await page.eval(() => document.body.innerText.includes('KHAIGIANG20')),
    true,
  );
  for (const width of [1440, 768, 390]) {
    await page.setViewport({
      width,
      height: width === 390 ? 844 : 900,
      mobile: width === 390,
    });
    await sleep(150);
    assert.ok(
      await page.eval(
        (w) =>
          document.documentElement.scrollWidth <=
            document.documentElement.clientWidth &&
          document.documentElement.clientWidth <= w,
        width,
      ),
      `Detail overflows at ${width}`,
    );
    { const metrics = await page.eval(() => ({clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,innerWidth,screenWidth:screen.width})); writeFileSync(resolve(out, 'metrics-'+String(++metricIndex)+'.json'), JSON.stringify(metrics,null,2)); }
    await page.screenshot({
      path: `${out}/detail-${width}.png`,
      format: 'png',
      fullPage: true,
    });
  }
  await page.setViewport({ width: 1440, height: 900 });
  await page.eval(() =>
    [...document.querySelectorAll('button')]
      .find((b) => b.textContent.trim() === 'Tạo mã')
      .click(),
  );
  await sleep(100);
  await page.eval(() => {
    const input = document.querySelector('input.uppercase');
    input.value = 'ADMIN-NEW';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('form').requestSubmit();
  });
  await sleep(600);
  assert.ok(await db.collection('coupon_codes').findOne({ code: 'ADMIN-NEW' }));
  await page.eval(() =>
    [...document.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Tạo mã')
      .click(),
  );
  await page.eval(() => {
    const form = document.querySelector('form');
    const code = form.querySelector('input.uppercase');
    code.value = 'ASSIGNED-UI';
    code.dispatchEvent(new Event('input', { bubbles: true }));
    const distribution = form.querySelector('select');
    distribution.value = 'assigned';
    distribution.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await waitFor(
    page,
    () => !!document.querySelector('[role="combobox"]'),
    'recipient combobox',
  );
  await page.eval(() =>
    document.querySelector('button[aria-label="Xem tất cả học viên"]').click(),
  );
  await waitFor(
    page,
    () => document.querySelectorAll('[role="option"]').length === 20,
    'first page of students',
  );
  await page.eval(() =>
    [...document.querySelectorAll('.recipient-select button')]
      .find((button) => button.textContent.includes('Tải thêm'))
      .click(),
  );
  await waitFor(
    page,
    () => document.querySelectorAll('[role="option"]').length === 26,
    'all student pages',
  );
  assert.equal(
    await page.eval(() =>
      document
        .querySelector('.recipient-select')
        .innerText.includes('admin-coupons@example.test'),
    ),
    false,
  );
  for (const width of [1440, 768, 390]) {
    await page.setViewport({
      width,
      height: width === 390 ? 844 : 900,
      mobile: width === 390,
    });
    await sleep(400);
    await page.eval(() =>
      document
        .querySelector('.recipient-select')
        .scrollIntoView({ block: 'center' }),
    );
    { const metrics = await page.eval(() => ({clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,innerWidth,screenWidth:screen.width})); writeFileSync(resolve(out, 'metrics-'+String(++metricIndex)+'.json'), JSON.stringify(metrics,null,2)); }
    await page.screenshot({
      path: `${out}/recipient-${width}.png`,
      format: 'png',
      fullPage: true,
    });
    assert.ok(
      await page.eval(
        (w) =>
          document.documentElement.scrollWidth <=
            document.documentElement.clientWidth &&
          document.documentElement.clientWidth <= w,
        width,
      ),
      `Recipient picker overflows at ${width}`,
    );
  }
  async function typeRecipient(value) {
    await page.eval((text) => {
      const input = document.querySelector('[role="combobox"]');
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  }
  await typeRecipient('learner');
  await sleep(300);
  await typeRecipient('student-coupons');
  await waitFor(
    page,
    () =>
      document.querySelectorAll('[role="option"]').length === 1 &&
      document
        .querySelector('[role="option"]')
        .textContent.includes('student-coupons@example.test'),
    'filtered recipient',
  );
  await sleep(900);
  assert.equal(
    await page.eval(() => document.querySelectorAll('[role="option"]').length),
    1,
  );
  await page.eval(() => document.querySelector('form').requestSubmit());
  assert.equal(
    await db.collection('coupon_codes').findOne({ code: 'ASSIGNED-UI' }),
    null,
  );
  await page.eval(() =>
    document
      .querySelector('[role="combobox"]')
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      ),
  );
  await sleep(50);
  await page.eval(() =>
    document
      .querySelector('[role="combobox"]')
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      ),
  );
  assert.equal(
    await page.eval(() =>
      document.querySelector('[role="combobox"]').getAttribute('aria-expanded'),
    ),
    'false',
  );
  await page.eval(() => document.querySelector('form').requestSubmit());
  await waitFor(
    page,
    () => !document.querySelector('.recipient-select'),
    'assigned code saved',
  );
  const assignedCode = await db
    .collection('coupon_codes')
    .findOne({ code: 'ASSIGNED-UI' });
  assert.ok(assignedCode);
  assert.equal(String(assignedCode.assignedUserId), String(student._id));
  assert.equal(assignedCode.isPublic, false);
  await page.setViewport({ width: 1440, height: 900 });
  async function clickText(text, scope = 'button') {
    await page.eval(
      ({ text, scope }) =>
        [...document.querySelectorAll(scope)]
          .find((button) => button.textContent.trim() === text)
          .click(),
      { text, scope },
    );
  }
  await page.eval(() =>
    document.querySelector('[aria-label="Xóa mã ASSIGNED-UI"]').click(),
  );
  await waitFor(
    page,
    () => !!document.querySelector('dialog[open]'),
    'delete confirmation',
  );
  await clickText('Hủy', 'dialog[open] button');
  assert.equal(
    (await db.collection('coupon_codes').findOne({ _id: assignedCode._id }))
      .deletedAt,
    null,
  );
  await page.eval(() =>
    document.querySelector('[aria-label="Xóa mã ASSIGNED-UI"]').click(),
  );
  await clickText('Xóa và giữ lịch sử', 'dialog[open] button');
  await waitFor(
    page,
    () => !document.querySelector('[aria-label="Xóa mã ASSIGNED-UI"]'),
    'code hidden after delete',
  );
  assert.ok(
    (await db.collection('coupon_codes').findOne({ _id: assignedCode._id }))
      .deletedAt,
  );
  assert.equal(
    await page.eval(() =>
      document.querySelector('[data-code-view="deleted"]').textContent.trim(),
    ),
    'Đã xóa (1)',
  );
  await page.eval(() =>
    document.querySelector('[data-code-view="deleted"]').click(),
  );
  await waitFor(
    page,
    () =>
      !![...document.querySelectorAll('button')].find(
        (button) => button.textContent.trim() === 'Khôi phục mã',
      ),
    'deleted-code list',
  );
  assert.equal(
    await page.eval(() =>
      document
        .querySelector('[data-code-view="deleted"]')
        .getAttribute('aria-pressed'),
    ),
    'true',
  );
  await clickText('Khôi phục mã');
  await waitFor(
    page,
    () => !document.querySelector('tbody').textContent.includes('ASSIGNED-UI'),
    'code restored out of trash',
  );
  assert.equal(
    (await db.collection('coupon_codes').findOne({ _id: assignedCode._id }))
      .status,
    'DISABLED',
  );
  assert.equal(
    await page.eval(() =>
      document.querySelector('[data-code-view="active"]').textContent.trim(),
    ),
    'Tất cả (3)',
  );
  await page.eval(() =>
    document.querySelector('[data-code-view="active"]').click(),
  );
  await waitFor(
    page,
    () => !!document.querySelector('[aria-label="Xóa mã ASSIGNED-UI"]'),
    'active-code list restored',
  );
  await clickText('Xóa chương trình');
  await waitFor(
    page,
    () => !!document.querySelector('dialog[open]'),
    'campaign confirmation',
  );
  await clickText('Xóa và giữ lịch sử', 'dialog[open] button');
  await waitFor(
    page,
    () => document.querySelector('h1')?.textContent === 'Mã giảm giá',
    'campaign deleted',
  );
  assert.ok(
    (
      await db
        .collection('coupon_campaigns')
        .findOne({ _id: new Types.ObjectId(campaignId) })
    ).deletedAt,
  );
  await waitFor(
    page,
    () =>
      document
        .querySelector('[data-campaign-view="deleted"]')
        ?.textContent.trim() === 'Đã xóa (1)' &&
      !document.querySelector('[data-campaign-view="deleted"]').disabled,
    'campaign navigation counts',
  );
  await page.eval(() =>
    document.querySelector('[data-campaign-view="deleted"]').click(),
  );
  await waitFor(
    page,
    () =>
      document
        .querySelector('tbody')
        ?.textContent.includes('Ưu đãi khai giảng NextCode'),
    'deleted-campaign list',
  );
  await clickText('Quản lý mã');
  await waitFor(
    page,
    () =>
      !![...document.querySelectorAll('button')].find(
        (button) => button.textContent.trim() === 'Khôi phục chương trình',
      ),
    'deleted-campaign detail',
  );
  await clickText('Khôi phục chương trình');
  await waitFor(
    page,
    () =>
      !![...document.querySelectorAll('button')].find(
        (button) => button.textContent.trim() === 'Kích hoạt',
      ),
    'campaign restored paused',
  );
  assert.equal(
    (
      await db
        .collection('coupon_campaigns')
        .findOne({ _id: new Types.ObjectId(campaignId) })
    ).status,
    'PAUSED',
  );
  await clickText('Kích hoạt');
  await waitFor(
    page,
    () =>
      !![...document.querySelectorAll('button')].find(
        (button) => button.textContent.trim() === 'Tạm dừng',
      ),
    'campaign activated',
  );
  results.push(
    'Recipient combobox: browse 26 students, pagination, debounce/stale-response protection, keyboard selection, assigned code saved. Soft deletion: cancel/confirm, trash lists and safe restore passed.',
  );
  await page.eval(() =>
    [...document.querySelectorAll('button')]
      .find((b) => b.textContent.trim() === 'Tạm dừng')
      .click(),
  );
  await sleep(500);
  assert.equal(
    (
      await db
        .collection('coupon_campaigns')
        .findOne({ _id: new Types.ObjectId(campaignId) })
    ).status,
    'PAUSED',
  );
  assert.equal(
    (
      await request('/orders/preview', studentToken, {
        courseId,
        couponCode: 'KHAIGIANG20',
      })
    ).status,
    400,
  );
  results.push(
    'Browser: admin login, lists/detail/forms at desktop/tablet/mobile, create code, pause campaign passed',
  );
  assert.equal(
    (
      await request(
        `/manage/coupons/${campaignId}/status`,
        adminToken,
        { status: 'ACTIVE' },
        'PATCH',
      )
    ).status,
    200,
  );
  await page.eval(
    async ({ email, password }) => {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) throw new Error('Student login failed');
    },
    { email: student.email, password },
  );
  await page.goto(`${url}/checkout/${courseId}`);
  await waitFor(
    page,
    () => document.body.innerText.includes('KHAIGIANG20'),
    'student checkout',
  );
  assert.ok(
    await page.eval(() => document.body.innerText.includes('KHAIGIANG20')),
  );
  await page.eval(() =>
    [...document.querySelectorAll('button')]
      .find((button) => button.innerText.includes('KHAIGIANG20'))
      .click(),
  );
  await sleep(500);
  assert.ok(
    await page.eval(() =>
      document.body.innerText.includes('Đã áp dụng mã KHAIGIANG20'),
    ),
  );
  assert.equal(await db.collection('coupon_redemptions').countDocuments(), 0);
  for (const width of [1440, 390]) {
    await page.setViewport({
      width,
      height: width === 390 ? 844 : 900,
      mobile: width === 390,
    });
    await sleep(400);
    assert.ok(
      await page.eval(
        (w) =>
          document.documentElement.scrollWidth <=
            document.documentElement.clientWidth &&
          document.documentElement.clientWidth <= w,
        width,
      ),
      `Checkout overflows at ${width}`,
    );
    { const metrics = await page.eval(() => ({clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,innerWidth,screenWidth:screen.width})); writeFileSync(resolve(out, 'metrics-'+String(++metricIndex)+'.json'), JSON.stringify(metrics,null,2)); }
    await page.screenshot({
      path: `${out}/checkout-${width}.png`,
      format: 'png',
      fullPage: true,
    });
  }
  results.push(
    'Browser: student sees DB coupon, applies it, and preview does not reserve a slot',
  );
  assert.deepEqual(page.consoleErrors, []);
  if (process.argv.includes('--inspect')) {
    // Each inspector starts a fresh profile and logs in to the QA server only.
    for (const [name, next] of [
      ['list', '/dashboard/coupons'],
      ['detail', `/dashboard/coupons?campaign=${campaignId}`],
    ]) {
      const target = `${url}/_qa/login?next=${encodeURIComponent(next)}`;
      const exitCode = await new Promise((done, fail) => {
        const child = spawn(
          process.execPath,
          [
            '.agents/skills/design-taste-frontend/scripts/inspect.mjs',
            '--app',
            target,
            '--allow',
            'button-fx,ui-wrapper,hero-void,sidebar-phone',
            '--out',
            `${out}/inspect-${name}`,
          ],
          { stdio: 'inherit', windowsHide: true },
        );
        child.once('error', fail);
        child.once('exit', done);
      });
      assert.equal(exitCode, 0, `Inspector failed for ${name}`);
    }
  }
  writeFileSync(
    `${out}/results.json`,
    JSON.stringify(
      {
        results,
        screenshots: ['list', 'form', 'detail'],
        db: 'isolated disposable database',
        payos: 'stubbed; no real payment calls',
      },
      null,
      2,
    ),
  );
  console.log(results.join('\n'));
} catch (error) {
  if (qaPage) {
    await qaPage.screenshot({
      path: `${out}/failure.png`,
      format: 'png',
      fullPage: true,
    });
    console.log(
      await qaPage.eval(() => ({
        url: location.pathname,
        text: document.body.innerText.slice(0, 1800),
      })),
    );
    console.log(qaPage.consoleErrors);
  }
  throw error;
} finally {
  if (browser) await browser.close();
  if (db) {
    assert.equal(db.name, dbName);
    assert.ok(dbName.startsWith('nextcode_coupon_test_ui_'));
    await db.dropDatabase();
  }
  if (app) await app.close();
}
