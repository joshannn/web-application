// Opening sequence, about 2.2 seconds.
// Every animation only describes where an element STARTS. It ends on the element's normal CSS,
// so finishing or skipping always lands exactly on the real, interactive hero.
$(() => {
  const SETTLE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const GLIDE = 'cubic-bezier(0.55, 0, 0.2, 1)'; // soft start, so the sideways drift has no jerk
  const sound = $('#sunriseSound')[0];
  let running = [];

  const from = (selector, start, delay, duration, easing = SETTLE) =>
    $(selector).toArray().map((element) =>
      element.animate([{ ...start, offset: 0 }], { delay, duration, easing, fill: 'backwards' }));

  const finish = () => {
    running.forEach((animation) => animation.finish());
    running = [];
    $('body').removeClass('intro-running');
    $('#skipBtn, #startBtn').prop('hidden', true);
  };

  const skip = () => {
    sound.pause();
    finish();
  };

  // Starts sound and motion together. Rejects if the browser blocks sound before a click.
  const begin = async () => {
    const current = running;
    sound.currentTime = 0;
    await sound.play();
    if (current !== running) return;
    $('#startBtn').prop('hidden', true);
    current.forEach((animation) => animation.play());
  };

  const play = () => {
    skip();
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('body').addClass('intro-running');
    $('#skipBtn').prop('hidden', false);

    // Distance from the sun's resting place back to its starting point on the horizon.
    const hero = $('#hero')[0].getBoundingClientRect();
    const sun = $('.sun')[0].getBoundingClientRect();
    const dx = hero.left + hero.width / 2 - (sun.left + sun.width / 2);
    const dy = hero.top + hero.height * 0.8 + sun.height * 0.25 - (sun.top + sun.height / 2);

    const up = { opacity: 0, transform: 'translate3d(0, 16px, 0)' };

    running = [
      // one sun: it rises, then drifts right while still rising, which draws an arc
      ...from('.sun-y', { transform: `translate3d(0, ${dy}px, 0)` }, 0, 1500),
      ...from('.sun-x', { transform: `translate3d(${dx}px, 0, 0)` }, 550, 1350, GLIDE),
      ...from('.sun', { transform: 'translate(-50%, -50%) scale(0.82)' }, 0, 1900),
      ...from('.horizon', { transform: 'translate3d(0, 0, 0)' }, 350, 850, GLIDE),
      // the shadow wipes in and stops as the sun comes to rest
      ...from('.shade', { clipPath: 'polygon(164% 0, 164% 0, 164% 100%, 100% 100%)' }, 1000, 950),
      // type, 80ms apart
      ...from('.topbar', { opacity: 0, transform: 'translate3d(0, -16px, 0)' }, 1050, 550),
      ...['.nepali', '.title', 'div.reveal'].flatMap((part, i) => from(`.hero ${part}`, up, 1130 + i * 80, 600)),
      ...from('.slider-label', up, 1370, 500),
      ...from('.track', { transform: 'scaleX(0)' }, 1420, 550),
      ...from('#shadeRange', { opacity: 0, transform: 'translate3d(-28px, 0, 0)' }, 1700, 500, 'cubic-bezier(0.34, 1.56, 0.64, 1)')
    ];

    const current = running;
    current.forEach((animation) => animation.pause()); // wait at the first frame for the sound
    begin().catch(() => {
      if (current === running) $('#startBtn').prop('hidden', false);
    });
    Promise.all(current.map((a) => a.finished)).then(() => { if (current === running) finish(); }).catch(() => {});
    session.set('introSeen', true);
  };

  $('#startBtn').on('click', (e) => {
    e.stopPropagation();
    // If the file cannot play at all, run the sunrise silently.
    begin().catch(() => {
      $('#startBtn').prop('hidden', true);
      running.forEach((animation) => animation.play());
    });
  });
  $('#startBtn').on('keydown', (e) => e.stopPropagation());
  $('#skipBtn').on('keydown', (e) => e.stopPropagation()).on('click', skip);

  // While the intro moves, any click or key press jumps to the end.
  $(document).on('click keydown', () => {
    if ($('body').hasClass('intro-running') && $('#startBtn').prop('hidden')) skip();
  });
  $(window).on('resize', finish);
  $('#replayBtn').on('click', (e) => {
    e.stopPropagation();
    $('#menu')[0].close();
    play();
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) $('#replayBtn').prop('hidden', true);
  else if (!session.get('introSeen', false) && !location.hash) play();
  $('html').removeClass('intro-pending');
});
