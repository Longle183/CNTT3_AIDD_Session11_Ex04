import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('hủy các buổi còn lại từ tuần giữa giữ tuần trước và hủy từ tuần đó trở đi (Spec §5.6)', async () => {
  const created = await app.book({
    date: '2099-07-06',
    title: 'Giao ban sáng',
    startTime: '09:00',
    endTime: '10:00',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(created.status, 201);

  const seriesBefore = (await app.listBookings())
    .filter((item) => item.title === 'Giao ban sáng')
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(seriesBefore.length, 3);
  assert.ok(seriesBefore[0].seriesId);
  assert.equal(seriesBefore[1].seriesId, seriesBefore[0].seriesId);
  assert.equal(seriesBefore[2].seriesId, seriesBefore[0].seriesId);

  const week2 = seriesBefore[1];
  const cancelRes = await app.api(`/api/bookings/${week2.id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(cancelRes.status, 200);

  const seriesAfter = (await app.listBookings())
    .filter((item) => item.title === 'Giao ban sáng')
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(seriesAfter.length, 3);
  assert.equal(seriesAfter[0].status, 'booked');
  assert.equal(seriesAfter[1].status, 'cancelled');
  assert.equal(seriesAfter[2].status, 'cancelled');
});

test('đặt các tuần còn trống khi trùng một phần lưu đúng các tuần trống và không ghi đè lịch chặn (Spec §5.2)', async () => {
  const blocker = await app.book({
    date: '2099-08-10',
    title: 'Lịch đã có',
    startTime: '14:00',
    endTime: '15:00',
  });
  assert.equal(blocker.status, 201);

  const response = await app.book({
    date: '2099-08-03',
    title: 'Họp định kỳ',
    startTime: '14:00',
    endTime: '15:00',
    repeatWeekly: true,
    weeks: 3,
    skipConflicts: true,
  });
  assert.equal(response.status, 201);
  assert.deepEqual(response.body.dates, ['2099-08-03', '2099-08-17']);
  assert.equal(response.body.createdCount, 2);

  const all = await app.listBookings();
  const createdSeries = all
    .filter((item) => item.title === 'Họp định kỳ')
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(createdSeries.length, 2);
  assert.deepEqual(createdSeries.map((item) => item.date), ['2099-08-03', '2099-08-17']);
  assert.ok(createdSeries.every((item) => item.status === 'booked'));
  assert.equal(createdSeries[0].seriesId, createdSeries[1].seriesId);

  const originalBlocker = all.find((item) => item.title === 'Lịch đã có' && item.date === '2099-08-10');
  assert.ok(originalBlocker);
  assert.equal(originalBlocker.status, 'booked');
});

test('khung giờ của buổi đã bị hủy được coi là trống khi đặt chuỗi lặp mới (Spec §4.3)', async () => {
  const first = await app.book({
    date: '2099-09-14',
    title: 'Lịch cũ sẽ hủy',
    startTime: '09:00',
    endTime: '10:00',
  });
  assert.equal(first.status, 201);

  const target = (await app.listBookings()).find((item) => item.title === 'Lịch cũ sẽ hủy');
  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 200);

  const seriesRes = await app.book({
    date: '2099-09-07',
    title: 'Chuỗi mới qua slot đã hủy',
    startTime: '09:00',
    endTime: '10:00',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(seriesRes.status, 201);
  assert.deepEqual(seriesRes.body.dates, ['2099-09-07', '2099-09-14', '2099-09-21']);

  const all = await app.listBookings();
  const oldBooking = all.find((item) => item.id === target.id);
  assert.equal(oldBooking.status, 'cancelled');
  const newSeries = all.filter((item) => item.title === 'Chuỗi mới qua slot đã hủy');
  assert.equal(newSeries.length, 3);
  assert.ok(newSeries.every((item) => item.status === 'booked'));
});
