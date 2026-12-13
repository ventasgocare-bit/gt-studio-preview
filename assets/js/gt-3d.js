/* GT · efectos 3D (mismo enfoque que la web de Pymaker, en la estética de GT)
   1) Monograma GT en 3D real con Three.js: extruido, satinado dorado como el bordado,
      gira solo y responde al mouse y al scroll.
   2) Tarjetas de "Compra por línea" que se enderezan en perspectiva al entrar en pantalla.
   Sin módulos ES, todo en IIFE; si algo falla, la página sigue igual. */
(function () {
  "use strict";
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[GT 3D] " + name + ":", e); } }
  var canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;

  function buildShapes(d) {
    var t = d.replace(/([MLCz])/g, " $1 ").trim().split(/\s+/);
    var p = new THREE.ShapePath(), i = 0;
    var n = function () { return parseFloat(t[i++]); };
    while (i < t.length) {
      var c = t[i++];
      if (c === "M") p.moveTo(n(), -n());
      else if (c === "L") p.lineTo(n(), -n());
      else if (c === "C") p.bezierCurveTo(n(), -n(), n(), -n(), n(), -n());
    }
    return p.toShapes(true);
  }

  function initMono3D() {
    var box = document.getElementById("gt3d");
    if (!box || !window.THREE || !window.GT_SHAPE) return;
    var test = document.createElement("canvas");
    if (!(test.getContext("webgl2") || test.getContext("webgl"))) return;

    var mobile = window.innerWidth < 900;
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    box.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 11);

    // Luz de estudio neutra: blanca arriba, contraluz cálido suave
    scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1a, 1.1));
    var key = new THREE.DirectionalLight(0xffffff, 3.4); key.position.set(4, 6, 8); scene.add(key);
    var rim = new THREE.DirectionalLight(0xF5EDE7, 2.6); rim.position.set(-7, 3, -5); scene.add(rim);
    var low = new THREE.DirectionalLight(0xffffff, 0.8); low.position.set(0, -6, 4); scene.add(low);

    var opts = { depth: 34, curveSegments: 24, bevelEnabled: true, bevelThickness: 7, bevelSize: 3.5, bevelOffset: -1, bevelSegments: 6 };
    var shapes = [];
    window.GT_SHAPE.forEach(function (d) { shapes = shapes.concat(buildShapes(d)); });
    var geo = new THREE.ExtrudeGeometry(shapes, opts);
    geo.computeBoundingBox();
    var bb = geo.boundingBox;
    geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);

    // Dorado satinado, como el bordado de GT Original
    var mat = new THREE.MeshPhysicalMaterial({ color: 0xD9B77E, metalness: 0.8, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.4 });
    var mesh = new THREE.Mesh(geo, mat);
    var size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y);
    mesh.scale.setScalar(parseFloat(box.getAttribute("data-scale") || "4.4") / size);
    var group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    function resize() {
      var w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);
    box.classList.add("ready");

    var mx = 0, my = 0, sx = 0, sy = 0, visible = true, t0 = performance.now();
    if (canHover) window.addEventListener("mousemove", function (e) {
      mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { var was = visible; visible = en[0].isIntersecting; if (visible && !was) requestAnimationFrame(loop); }).observe(box);
    }
    function loop(now) {
      if (!visible) return;
      var t = (now - t0) / 1000;
      sx += (mx - sx) * 0.06; sy += (my - sy) * 0.06;
      var r = box.getBoundingClientRect();
      var prog = 1 - (r.top + r.height / 2) / window.innerHeight; // 0..1 al pasar por la pantalla
      group.rotation.y = Math.sin(t * 0.45) * 0.55 + sx * 0.9 + (prog - 0.5) * 1.4;
      group.rotation.x = Math.sin(t * 0.35) * 0.08 + sy * 0.45;
      group.position.y = Math.sin(t * 1.0) * 0.08;
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* Tarjetas que se enderezan en perspectiva al hacer scroll */
  function initTiltIn() {
    var wrap = document.querySelector(".lines2 .tiles");
    if (!wrap) return;
    var tiles = wrap.querySelectorAll(".tile");
    if (!tiles.length) return;
    wrap.classList.add("tilt3d");
    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      tiles.forEach(function (el, i) {
        var r = el.getBoundingClientRect();
        var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
        var rot = (1 - p) * (14 + (i % 4) * 3);
        var z = (1 - p) * -90;
        el.style.transform = "perspective(1400px) rotateX(" + rot.toFixed(2) + "deg) translateZ(" + z.toFixed(1) + "px)";
      });
      ticking = false;
    }
    update();
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
  }

  function boot() {
    safe(initMono3D, "monograma");
    safe(initTiltIn, "tarjetas");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
