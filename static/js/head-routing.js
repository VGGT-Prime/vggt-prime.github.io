(() => {
  const player = document.querySelector('.routing-player');
  const scenePicker = player.querySelector('#routing-scene');
  const attention = player.querySelector('.routing-attention');
  const views = player.querySelector('.routing-views');
  const layers = player.querySelector('.routing-layers');
  const chart = player.querySelector('.routing-layer-chart');
  const layerHeading = player.querySelector('[data-routing-layer]');
  const summary = player.querySelector('[data-routing-summary]');
  const image = player.querySelector('.routing-reconstruction');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const headCount = 16;
  const layerDurationMs = 1000;
  const modeKeys = ['mean', 'surrogate', 'exact'];
  const modes = ['mean pooling', 'linear surrogate', 'full attention'];
  const paths = modeKeys.map(key => player.querySelector('.routing-paths .routing-' + key));
  const pathCounts = paths.map(path => path.querySelector('[data-routing-path-count]'));
  const headLabels = [...player.querySelectorAll('.routing-head-count')];
  const headMeters = [...player.querySelectorAll('.routing-head-meter')];

  const scenes = {
    rushmore: { name: 'Mount Rushmore', prefix: 'routing', height: 178, output: [540, 449] },
    vehicle: { name: 'the blue vehicle', prefix: 'routing-vehicle', height: 135, output: [520, 351] },
    bear: { name: 'the stuffed bear', prefix: 'routing-bear', height: 135, output: [493, 425] },
    chess: { name: 'the chess room', prefix: 'routing-chess', height: 180, output: [520, 417] },
    kitchen: { name: 'the kitchen', prefix: 'routing-kitchen', height: 180, output: [520, 416] },
  };

  let activeLayers = routingByScene[scenePicker.value];
  let currentLayer = 0;
  let timer = null;
  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        if (entries.some(entry => entry.intersectionRatio >= .15)) startRun();
      }, { threshold: .15 })
    : null;

  const layerOptions = activeLayers.map((_, index) => {
    const column = document.createElement('label');
    column.className = 'routing-layer-column';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'routing-layer';
    radio.value = index;
    radio.setAttribute('aria-label', 'Layer ' + index);

    const bar = document.createElement('span');
    bar.className = 'routing-layer-bar';
    bar.setAttribute('aria-hidden', 'true');
    const segments = modeKeys.map(key => {
      const segment = document.createElement('span');
      segment.className = 'routing-' + key;
      bar.append(segment);
      return segment;
    });
    const caption = document.createElement('span');
    caption.className = 'routing-layer-number';
    caption.textContent = String(index);
    caption.setAttribute('aria-hidden', 'true');
    column.append(radio, bar, caption);
    chart.append(column);
    return { column, radio, segments };
  });

  function showChart() {
    activeLayers.forEach((mix, index) => {
      const { segments } = layerOptions[index];
      mix.forEach((count, mode) => segments[mode].style.setProperty('--heads', String(count)));
    });
  }

  function showLayer(index, announce = false) {
    layerOptions[currentLayer].column.removeAttribute('data-current');
    currentLayer = index;
    layerOptions[index].column.setAttribute('data-current', '');
    layerOptions[index].radio.checked = true;
    layerHeading.textContent = 'Layer ' + index;

    const counts = activeLayers[index];
    counts.forEach((count, mode) => {
      const share = count / headCount * 100 + '%';
      paths[mode].toggleAttribute('data-active', count > 0);
      paths[mode].style.setProperty('--route-share', share);
      pathCounts[mode].textContent = count;
      headLabels[mode].textContent = count + ' / ' + headCount + ' heads';
      headMeters[mode].style.setProperty('--route-share', share);
    });
    if (announce) {
      const breakdown = counts.map((count, mode) => count + ' ' + modes[mode]).join(', ');
      summary.textContent = layerHeading.textContent + '. ' + breakdown + '.';
    }
  }

  function stopRun() {
    if (observer) observer.disconnect();
    clearTimeout(timer);
    timer = null;
    delete player.dataset.running;
    player.classList.remove('routing-output-pending');
  }

  function showScene() {
    const scene = scenes[scenePicker.value];
    const base = 'static/images/' + scene.prefix;
    views.setAttribute('aria-label', 'Input views of ' + scene.name);
    views.querySelectorAll('img').forEach((view, index) => {
      view.alt = 'View ' + (index + 1) + ' of ' + scene.name;
      view.height = scene.height;
      view.src = base + '-view-' + (index + 1) + '.webp';
    });
    image.width = scene.output[0];
    image.height = scene.output[1];
    image.alt = 'VGGT-Prime point cloud of ' + scene.name;
    image.src = base + '-reconstruction.webp';

    activeLayers = routingByScene[scenePicker.value];
    showChart();
    prepareRun();
  }

  function prepareRun() {
    stopRun();
    showLayer(motion.matches ? activeLayers.length - 1 : 0, motion.matches);
    if (motion.matches) return;
    if (!observer) return startRun();
    // On narrow screens the diagram and chart can be a full viewport apart.
    observer.observe(attention);
    observer.observe(layers);
  }

  function startRun() {
    if (timer !== null || motion.matches) return;
    if (observer) observer.disconnect();
    player.dataset.running = 'input';
    player.classList.add('routing-output-pending');
    timer = setTimeout(advance, 450, 0);
  }

  function advance(nextLayer) {
    const last = nextLayer === activeLayers.length - 1;
    player.dataset.running = 'layers';
    showLayer(nextLayer, last);
    timer = last
      ? setTimeout(showOutput, layerDurationMs)
      : setTimeout(advance, layerDurationMs, nextLayer + 1);
  }

  function showOutput() {
    player.dataset.running = 'output';
    player.classList.remove('routing-output-pending');
    timer = setTimeout(stopRun, 400);
  }

  chart.addEventListener('click', stopRun);
  chart.addEventListener('focusin', stopRun);
  chart.addEventListener('change', event => {
    if (event.target.name !== 'routing-layer') return;
    stopRun();
    showLayer(Number(event.target.value), true);
  });
  scenePicker.addEventListener('change', showScene);
  if (motion.addEventListener) motion.addEventListener('change', prepareRun);
  else motion.addListener(prepareRun);

  player.querySelector('.routing-scene-picker').hidden = false;
  layers.hidden = false;
  player.querySelector('.routing-detail').hidden = false;
  showScene();
})();
