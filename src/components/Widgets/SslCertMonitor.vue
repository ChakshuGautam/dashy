<template>
<div class="ssl-cert-monitor-wrapper">
  <!-- Certificate Domain and Expiry Info -->
  <div class="expiry-wrap" v-if="certInfo" @click="toggleCertInfo">
    <span class="name">{{ domain }}</span>
    <span v-if="!certInfo.valid" class="not-valid">
      Invalid Certificate
    </span>
    <span v-if="certInfo.valid"
      :class="`is-valid expire-date ${ getExpireColor(certInfo.validTo) }`">
      {{ certInfo.validTo | formatDate }}
    </span>
    <span v-if="certInfo.valid"
      :class="`is-valid time-left ${getExpireColor(certInfo.validTo) }`">
      {{ certInfo.validTo | formatTimeLeft }}
    </span>
  </div>
  <!-- Certificate Details -->
  <div v-if="showCertInfo && certInfo" class="cert-more-data">
    <div class="row">
      <span class="lbl">Issuer</span>
      <span class="val">{{ certInfo.issuer }}</span>
    </div>
    <div class="row">
      <span class="lbl">Valid From</span>
      <span class="val">{{ certInfo.validFrom | formatDate }}</span>
    </div>
    <div class="row">
      <span class="lbl">Valid To</span>
      <span class="val">{{ certInfo.validTo | formatDate }}</span>
    </div>
    <div class="row">
      <span class="lbl">Days Left</span>
      <span class="val">{{ getDaysLeft(certInfo.validTo) }}</span>
    </div>
    <div class="row" v-if="certInfo.dnsNames && certInfo.dnsNames.length > 0">
      <span class="lbl">Alt Names</span>
      <span class="val">{{ certInfo.dnsNames.join(', ') }}</span>
    </div>
  </div>
  <!-- Toggle Button -->
  <p @click="toggleCertInfo" class="expend-details-btn" v-if="certInfo">
    {{ showCertInfo ? $t('widgets.general.show-less') : $t('widgets.general.show-more') }}
  </p>
</div>
</template>

<script>
import WidgetMixin from '@/mixins/WidgetMixin';
import { timestampToDate, getTimeAgo } from '@/utils/MiscHelpers';

export default {
  mixins: [WidgetMixin],
  computed: {
    domain() {
      if (!this.options.domain) this.error('Missing Domain Name');
      return this.parseAsEnvVar(this.options.domain);
    },
    endpoint() {
      // Use a simple endpoint that checks SSL cert
      return `https://${this.domain}`;
    },
  },
  data() {
    return {
      certInfo: null,
      showCertInfo: false,
    };
  },
  filters: {
    formatDate(date) {
      if (!date) return 'No Date Supplied';
      return timestampToDate(date);
    },
    formatTimeLeft(date) {
      return getTimeAgo(new Date(date)).replace('in', '');
    },
  },
  methods: {
    /* Fetch SSL certificate info */
    fetchData() {
      // We'll use the server's SSL check endpoint
      const apiEndpoint = `/ssl-cert-check?domain=${this.domain}`;
      this.makeRequest(apiEndpoint).then(this.processData);
    },
    /* Process certificate data */
    processData(certData) {
      if (certData.error) {
        this.error(certData.error);
        return;
      }
      this.certInfo = {
        valid: certData.valid,
        issuer: certData.issuer,
        validFrom: certData.validFrom,
        validTo: certData.validTo,
        dnsNames: certData.dnsNames || [],
      };
    },
    getExpireColor(targetDate) {
      const now = new Date().getTime();
      const then = new Date(targetDate).getTime();
      const diff = Math.round((then - now) / (1000 * 60 * 60 * 24));
      if (diff < 7) return 'red';
      if (diff < 30) return 'orange';
      if (diff < 60) return 'yellow';
      if (diff >= 60) return 'green';
      return 'grey';
    },
    getDaysLeft(targetDate) {
      const now = new Date().getTime();
      const then = new Date(targetDate).getTime();
      const diff = Math.round((then - now) / (1000 * 60 * 60 * 24));
      return `${diff} days`;
    },
    /* Show / hide full certificate info */
    toggleCertInfo() {
      this.showCertInfo = !this.showCertInfo;
    },
  },
  mounted() {
    if (this.options.showFullInfo) this.showCertInfo = true;
  },
};
</script>

<style scoped lang="scss">
.ssl-cert-monitor-wrapper {
  color: var(--widget-text-color);
  padding: 0.25rem;
  cursor: default;
  overflow: auto;
}

.expiry-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--widget-text-color);
  cursor: default;
  font-size: 1.2rem;
  font-weight: bold;
  span.name {
    max-width: 50%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  span.not-valid {
    color: var(--danger);
  }
  span.expire-date {
    display: none;
    white-space: pre;
  }
  span.expire-date, span.time-left {
    &.red { color: var(--danger); }
    &.orange { color: var(--error); }
    &.yellow { color: var(--warning); }
    &.green { color: var(--success); }
    &.grey { color: var(--neutral); }
    &.blue { color: var(--info); }
  }
}

.ssl-cert-monitor-wrapper {
  &:hover {
    .expend-details-btn {
      visibility: visible;
    }
    span.expire-date {
      display: block;
    }
    span.time-left {
      display: none;
    }
  }
}

.expend-details-btn {
  visibility: hidden;
  margin: 0.2rem;
  font-size: 0.8rem;
  text-align: center;
  opacity: var(--dimming-factor);
  cursor: pointer;
}

.cert-more-data {
  display: flex;
  flex-direction: column;
  margin: 0.5rem 0;
  .row {
    display: flex;
    padding: 0.2rem 0;
    justify-content: space-between;
    opacity: var(--dimming-factor);
    color: var(--widget-text-color);
    &:not(:last-child) { border-bottom: 1px dashed var(--widget-text-color); }
    span.val {
      font-family: var(--font-monospace);
      max-width: 70%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: pre;
      &:hover {
        max-width: 100%;
      }
    }
  }
}
</style>
