// Sri Maruthi ERP runtime guard & helper patch
(function () {
  if (typeof window.closeModal !== "function") {
    window.closeModal = function () {
      var el = document.getElementById("modalBackdrop");
      if (el) el.classList.remove("open");
    };
  }
  if (typeof window.isExamAllowedByAdmin !== "function") {
    window.isExamAllowedByAdmin = function (examId) {
      try {
        var ev = (window.state && window.state.adminControls && window.state.adminControls.examResultsVisibility) || {};
        return ev[examId] !== false;
      } catch (_) {
        return true;
      }
    };
  }
  if (typeof window.computeGrade !== "function") {
    window.computeGrade = function (pct) {
      var p = Number(pct || 0);
      if (p >= 90) return "A+";
      if (p >= 80) return "A";
      if (p >= 70) return "B+";
      if (p >= 60) return "B";
      if (p >= 50) return "C";
      if (p >= 35) return "D";
      return "E";
    };
  }
})();
