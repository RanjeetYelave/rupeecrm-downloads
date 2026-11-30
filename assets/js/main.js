/**
 * RupeeCRM Official Website & Download Center — Client Application
 * Dynamic platform detection, release metadata loader, interactive showcase tabs,
 * pricing EMI calculator, and enquiry modals.
 */

(function () {
  'use strict';

  // State
  let releasesData = null;

  // Pricing Matrix with Exact Pre-Calculated No-Cost EMI
  const pricingData = {
    bronze: {
      upfront: { amount: "4,999", period: "one-time payment", note: "1 Year application licence" },
      emi3: { amount: "1,666.33", period: "/ month for 3 months", note: "3 × ₹1,666.33 No-Cost EMI" },
      emi6: { amount: "833.17", period: "/ month for 6 months", note: "6 × ₹833.17 No-Cost EMI" }
    },
    silver: {
      upfront: { amount: "9,999", period: "one-time payment", note: "3 Year application licence" },
      emi3: { amount: "3,333", period: "/ month for 3 months", note: "3 × ₹3,333.00 No-Cost EMI" },
      emi6: { amount: "1,666.50", period: "/ month for 6 months", note: "6 × ₹1,666.50 No-Cost EMI" }
    },
    gold: {
      upfront: { amount: "14,999", period: "pay once, use forever", note: "Lifetime application licence" },
      emi3: { amount: "4,999.67", period: "/ month for 3 months", note: "3 × ₹4,999.67 No-Cost EMI" },
      emi6: { amount: "2,499.83", period: "/ month for 6 months", note: "6 × ₹2,499.83 No-Cost EMI" }
    }
  };

  // DOM Elements
  const winCard = document.getElementById('win-download-card');
  const macCard = document.getElementById('mac-download-card');
  const winBtn = document.getElementById('win-download-btn');
  const macBtn = document.getElementById('mac-download-btn');
  const winVersionSpan = document.getElementById('win-version');
  const macVersionSpan = document.getElementById('mac-version');
  const winSizeSpan = document.getElementById('win-size');
  const macSizeSpan = document.getElementById('mac-size');
  const winDateSpan = document.getElementById('win-date');
  const macDateSpan = document.getElementById('mac-date');
  const winHashSpan = document.getElementById('win-sha256');
  const macHashSpan = document.getElementById('mac-sha256');
  const heroVersionBadge = document.getElementById('hero-version-badge');
  const heroDownloadBtn = document.getElementById('hero-download-btn');
  const toast = document.getElementById('toast');

  // Detect Platform
  function detectPlatform() {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('win')) return 'windows';
    if (ua.includes('mac')) return 'mac';
    return 'other';
  }

  // Format Date (e.g. Nov 28, 2026)
  function formatDate(isoStr) {
    if (!isoStr) return 'Recent';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return isoStr;
    }
  }

  // Show Toast
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  // Populate Release Data into UI
  function applyReleaseData(data) {
    releasesData = data;
    const latest = data.latest_downloads;
    const version = data.latest_version;
    const dateFormatted = formatDate(data.latest_release_date);

    // Hero badge & Footer version
    if (heroVersionBadge) {
      heroVersionBadge.textContent = `v${version}`;
    }
    const footerVersion = document.getElementById('footer-version');
    if (footerVersion) {
      footerVersion.textContent = `v${version}`;
    }

    // Windows
    if (latest.windows && latest.windows.available) {
      if (winVersionSpan) winVersionSpan.textContent = `v${version}`;
      if (winSizeSpan) winSizeSpan.textContent = `~${latest.windows.size}`;
      if (winDateSpan) winDateSpan.textContent = dateFormatted;
      if (winHashSpan && latest.windows.sha256) winHashSpan.textContent = latest.windows.sha256;
      if (winBtn && latest.windows.url) winBtn.href = latest.windows.url;
    }

    // macOS
    if (latest.mac_arm64 && latest.mac_arm64.available) {
      if (macVersionSpan) macVersionSpan.textContent = `v${version}`;
      if (macSizeSpan) macSizeSpan.textContent = `~${latest.mac_arm64.size}`;
      if (macDateSpan) macDateSpan.textContent = dateFormatted;
      if (macHashSpan && latest.mac_arm64.sha256) macHashSpan.textContent = latest.mac_arm64.sha256;
      if (macBtn && latest.mac_arm64.url) macBtn.href = latest.mac_arm64.url;
    }

    // Auto-highlight user's current operating system
    const platform = detectPlatform();
    if (platform === 'windows' && winCard) {
      winCard.classList.add('highlight-platform');
      if (heroDownloadBtn && latest.windows && latest.windows.url) {
        heroDownloadBtn.href = latest.windows.url;
        heroDownloadBtn.innerHTML = '<span>Download for Windows</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>';
      }
    } else if (platform === 'mac' && macCard) {
      macCard.classList.add('highlight-platform');
      if (heroDownloadBtn && latest.mac_arm64 && latest.mac_arm64.url) {
        heroDownloadBtn.href = latest.mac_arm64.url;
        heroDownloadBtn.innerHTML = '<span>Download for macOS</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>';
      }
    }
  }

  // Load Release Metadata from data/releases.json
  function loadReleaseMetadata() {
    fetch('data/releases.json')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        applyReleaseData(data);
      })
      .catch(err => {
        console.warn('Could not load releases.json; using built-in defaults:', err);
      });
  }

  // Copy Buttons for SHA-256 Checksums
  function initCopyButtons() {
    document.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = btn.getAttribute('data-target');
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;

        const textToCopy = targetEl.textContent.trim();
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast('SHA-256 checksum copied to clipboard!');
          const origText = btn.textContent;
          btn.textContent = 'Copied!';
          setTimeout(() => {
            btn.textContent = origText;
          }, 2000);
        }).catch(err => {
          console.error('Failed to copy checksum: ', err);
        });
      });
    });
  }

  // Interactive Product Showcase Tabs
  function initShowcaseTabs() {
    const tabBtns = document.querySelectorAll('.showcase-tab-btn');
    const panels = document.querySelectorAll('.showcase-panel');
    const modal = document.getElementById('lightbox-modal');
    const modalImg = document.getElementById('lightbox-img');

    if (!tabBtns.length || !panels.length) return;

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');

        tabBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        panels.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const targetPanel = document.getElementById(targetId);
        if (targetPanel) {
          targetPanel.classList.add('active');
        }
      });
    });

    // Enlarge button & screenshot click opens fullscreen lightbox
    document.querySelectorAll('.window-zoom-btn, .showcase-img, .preview-img').forEach(elem => {
      elem.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!modal || !modalImg) return;

        let src = elem.getAttribute('data-img');
        if (!src) {
          src = elem.tagName === 'IMG' ? elem.src : elem.closest('.showcase-window, .preview-frame').querySelector('img').src;
        }

        if (src) {
          modalImg.src = src;
          modal.classList.add('active');
        }
      });
    });

    // Close lightbox
    if (modal) {
      const closeBtn = document.getElementById('lightbox-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => modal.classList.remove('active'));
      }
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target === modalImg) {
          modal.classList.remove('active');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
          modal.classList.remove('active');
        }
      });
    }
  }

  // Pricing Mode Switcher (Upfront / 3-Month EMI / 6-Month EMI)
  function initPricingEMI() {
    const toggleBtns = document.querySelectorAll('.payment-toggle-btn');
    if (!toggleBtns.length) return;

    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode'); // 'upfront', 'emi3', 'emi6'
        toggleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        ['bronze', 'silver', 'gold'].forEach(tier => {
          const card = document.getElementById('pricing-' + tier);
          if (!card) return;
          const tierData = pricingData[tier][mode];
          const amountEl = card.querySelector('.price-amount');
          const periodEl = card.querySelector('.price-period');
          const emiBox = card.querySelector('.emi-detail-box');

          if (amountEl) amountEl.textContent = tierData.amount;
          if (periodEl) periodEl.textContent = tierData.period;
          if (emiBox) {
            emiBox.textContent = tierData.note;
            emiBox.style.display = (mode === 'upfront') ? 'none' : 'block';
          }
        });
      });
    });
  }

  // Purchase & Licence Enquiry Modal
  function initEnquiryModal() {
    const modal = document.getElementById('enquiry-modal');
    const closeBtn = document.getElementById('enquiry-close-btn');
    const planNameEl = document.getElementById('enquiry-plan-name');
    const planDurationEl = document.getElementById('enquiry-plan-duration');
    const planPriceEl = document.getElementById('enquiry-plan-price');
    const githubBtn = document.getElementById('enquiry-github-btn');
    const emailBtn = document.getElementById('enquiry-email-btn');

    document.querySelectorAll('.enquire-plan-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const plan = btn.getAttribute('data-plan') || 'Gold';
        const duration = btn.getAttribute('data-duration') || 'Lifetime Licence';
        const price = btn.getAttribute('data-price') || '₹14,999';

        if (planNameEl) planNameEl.textContent = `${plan} Plan`;
        if (planDurationEl) planDurationEl.textContent = duration;
        if (planPriceEl) planPriceEl.textContent = price;

        const issueTitle = encodeURIComponent(`RupeeCRM Licence Purchase Enquiry — ${plan} (${duration})`);
        const issueBody = encodeURIComponent(
          `### RupeeCRM Licence Purchase Enquiry\n\n` +
          `- **Selected Plan:** ${plan} (${duration})\n` +
          `- **Price:** ${price} (inclusive of GST)\n` +
          `- **Machine ID (MID):** [Paste your 16-character MID here, e.g. XXXX-XXXX-XXXX-XXXX]\n` +
          `- **Business / Firm Name:** [Your Business Name]\n` +
          `- **Contact Phone / WhatsApp:** [Your Phone Number]\n` +
          `- **Preferred Payment Mode:** [Upfront / 3-Month No-Cost EMI / 6-Month No-Cost EMI]\n\n` +
          `*Note: Machine ID can be copied in RupeeCRM Desktop under Settings -> License or directly from the startup activation prompt.*`
        );

        if (githubBtn) {
          githubBtn.href = `https://github.com/RanjeetYelave/Simple-Billing/issues/new?title=${issueTitle}&body=${issueBody}`;
        }

        const mailSubject = encodeURIComponent(`RupeeCRM Licence Purchase Enquiry: ${plan} Plan`);
        const mailBody = encodeURIComponent(
          `Hello,\n\nI would like to purchase RupeeCRM ${plan} Plan (${duration}) at ${price}.\n\n` +
          `Business Name:\nPhone / WhatsApp:\nMachine ID (MID): [XXXX-XXXX-XXXX-XXXX]\nPayment Mode: [Upfront / No-Cost EMI]\n\nThank you!`
        );
        if (emailBtn) {
          emailBtn.href = `mailto:ranjeetyelave@gmail.com?subject=${mailSubject}&body=${mailBody}`;
        }

        if (modal) modal.classList.add('active');
      });
    });

    if (closeBtn && modal) {
      closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
        modal.classList.remove('active');
      }
    });
  }

  // Mobile Navigation Hamburger Toggle
  function initMobileNav() {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
      links.classList.toggle('active');
      toggle.classList.toggle('active');
    });

    // Close menu when navigation link clicked
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        links.classList.remove('active');
        toggle.classList.remove('active');
      });
    });
  }

  // Initialize all interactive modules
  document.addEventListener('DOMContentLoaded', () => {
    initCopyButtons();
    initShowcaseTabs();
    initPricingEMI();
    initEnquiryModal();
    initMobileNav();
    loadReleaseMetadata();
  });
})();
