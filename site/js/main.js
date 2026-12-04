/* 소프트웨어학과 다시 만들기 - 자바스크립트
   1) 메뉴 열고 닫기  2) 학년별 교육과정 탭  3) 교수 카드 강조  4) 메인 코드 창 타이핑 */

document.documentElement.classList.add("js");

/* 1) 메뉴 열고 닫기 (좁은 화면) */
(function () {
  var button = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (!button || !nav) {
    return;
  }

  function setOpen(open) {
    nav.classList.toggle("open", open);
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.textContent = open ? "닫기" : "메뉴";
  }

  button.addEventListener("click", function () {
    setOpen(button.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      button.focus();
    }
  });
})();

/* 2) 학년별 교육과정 탭 */
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  if (tabs.length === 0) {
    return;
  }

  var cards = Array.prototype.slice.call(document.querySelectorAll(".year-card"));

  function select(tab, moveFocus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.setAttribute("tabindex", on ? "0" : "-1");
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    cards.forEach(function (c) {
      if (c.getAttribute("href") === "#" + tab.getAttribute("aria-controls")) {
        c.setAttribute("aria-current", "true");
      } else {
        c.removeAttribute("aria-current");
      }
    });
    if (moveFocus) {
      tab.focus();
    }
  }

  /* 4년 한눈에 카드를 누르면 그 학년 탭을 열고 탭 줄로 이동 */
  cards.forEach(function (card) {
    card.addEventListener("click", function (event) {
      var target = tabs.filter(function (t) {
        return "#" + t.getAttribute("aria-controls") === card.getAttribute("href");
      })[0];
      if (target) {
        event.preventDefault();
        select(target, false);
        history.replaceState(null, "", card.getAttribute("href"));
        target.parentNode.scrollIntoView();
      }
    });
  });

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      select(tab, false);
      history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
    });

    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") {
        next = tabs[(index + 1) % tabs.length];
      } else if (event.key === "ArrowLeft") {
        next = tabs[(index - 1 + tabs.length) % tabs.length];
      } else if (event.key === "Home") {
        next = tabs[0];
      } else if (event.key === "End") {
        next = tabs[tabs.length - 1];
      }
      if (next) {
        event.preventDefault();
        select(next, true);
      }
    });
  });

  /* 주소에 #grade3 처럼 적혀 있으면 그 학년부터 연다 */
  var fromHash = tabs.filter(function (t) {
    return "#" + t.getAttribute("aria-controls") === window.location.hash;
  })[0];
  select(fromHash || tabs[0], false);
})();

/* 3) 교수 카드 강조: 관심 분야 버튼을 누르면 맞는 카드만 강조 */
(function () {
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".chip-btn"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".prof"));
  var status = document.getElementById("filter-status");
  if (buttons.length === 0 || cards.length === 0) {
    return;
  }

  function apply(topic) {
    var count = 0;
    cards.forEach(function (card) {
      var tags = (card.getAttribute("data-tags") || "").split(" ");
      var match = topic === "all" || tags.indexOf(topic) !== -1;
      card.classList.toggle("is-match", topic !== "all" && match);
      card.classList.toggle("is-dim", topic !== "all" && !match);
      if (match) {
        count += 1;
      }
    });
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-topic") === topic ? "true" : "false");
    });
    if (status) {
      status.textContent =
        topic === "all"
          ? "교수 " + cards.length + "명을 모두 보여 줍니다."
          : "‘" + topic + "’ 분야 교수 " + count + "명을 강조했습니다.";
    }
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      var topic = b.getAttribute("data-topic");
      apply(b.getAttribute("aria-pressed") === "true" ? "all" : topic);
    });
  });

  apply("all");
})();

/* 4) 메인 코드 창: 글자가 한 자씩 쳐진 뒤 실행 결과가 한 줄씩 나온다. 두 번 반복하고 완성된 모습으로 멈춘다.
      '움직임 줄이기'를 켠 사람이나 자바스크립트가 꺼진 경우에는 처음부터 전부 보인다. */
(function () {
  var body = document.querySelector(".code-figure .code-body");
  if (!body) {
    return;
  }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var outLines = Array.prototype.slice.call(document.querySelectorAll(".code-figure .out-line"));
  var items = [];
  (function collect(parent) {
    Array.prototype.forEach.call(parent.childNodes, function (child) {
      if (child.nodeType === 3) {
        items.push({ node: child, text: child.nodeValue });
      } else {
        collect(child);
      }
    });
  })(body);

  var total = items.reduce(function (sum, item) {
    return sum + item.text.length;
  }, 0);

  /* 쳐지는 동안 창 높이가 변하지 않게 처음 높이를 잡아 둔다 (결과 줄은 숨기되 자리는 둔다) */
  body.style.minHeight = body.offsetHeight + "px";

  var cursor = document.createElement("span");
  cursor.className = "cursor";
  var rounds = 0;

  function removeCursor() {
    if (cursor.parentNode) {
      cursor.parentNode.removeChild(cursor);
    }
  }

  function render(count) {
    var left = count;
    var last = null;
    items.forEach(function (item) {
      var take = Math.max(0, Math.min(item.text.length, left));
      item.node.nodeValue = item.text.slice(0, take);
      left -= take;
      if (take > 0) {
        last = item.node;
      }
    });
    if (last) {
      last.parentNode.insertBefore(cursor, last.nextSibling);
    } else {
      removeCursor();
    }
  }

  function showResults(done) {
    var index = 0;
    var timer = window.setInterval(function () {
      outLines[index].classList.remove("is-hidden");
      index += 1;
      if (index >= outLines.length) {
        window.clearInterval(timer);
        done();
      }
    }, 420);
  }

  function prepare() {
    render(0);
    outLines.forEach(function (line) {
      line.classList.add("is-hidden");
    });
  }

  function play() {
    var shown = 0;
    prepare();
    var timer = window.setInterval(function () {
      shown += 1;
      render(shown);
      if (shown >= total) {
        window.clearInterval(timer);
        removeCursor();
        showResults(function () {
          rounds += 1;
          if (rounds < 2) {
            window.setTimeout(play, 3500);
          }
        });
      }
    }, 32);
  }

  prepare();
  window.setTimeout(play, 600);
})();
