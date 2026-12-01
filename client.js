/**
 * Image studio, browser half: a DSW two-pane creative studio with a visual
 * conversation rail on the left, a gallery-grade generation stream on the right,
 * and a unified bottom composer powered by `@deepseek-ai/dsh-client-ui-primitives`.
 *
 * Every credentialed call happens on the Host route; this module only submits
 * parameters and renders the returned image URLs.
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-plugin-image-studio',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React
    const {
      Button,
      IconCheckOutlineRegular,
      IconCloseOutlineRegular,
      IconCopyOutlineRegular,
      IconDownloadOutlineRegular,
      IconEditOutlineRegular,
      IconFullscreenOutlineRegular,
      IconPanelLeftOutlineRegular,
      IconPaperclipOutlineRegular,
      IconPlusOutlineRegular,
      IconRefreshOutlineRegular,
      IconRightUpOutlineRegular,
      IconSlidersTwoOutlineRegular,
      IconSparkleRegular,
      IconTrashOutlineRegular,
      IconWarningOutlineRegular,
      Input,
      Modal,
      Pill,
      StateDot,
      Tag,
      Toast,
      Tooltip,
      fileSizeText,
    } = require('@deepseek-ai/dsh-client-ui-primitives')

    /** Shared by the sidebar entry and the main panel it opens. */
    const PANEL_ID = 'image-studio'
    /** Sidebar position, between the skill manager at 6 and the account seat at 8. */
    const ENTRY_ORDER = 7
    /** Host route prefix owned by this plugin. */
    const API = '/api/image-gen'
    /** Dictionary namespace owned by this plugin. */
    const NS = 'imageStudio'

    /** Where the in-flight job id survives a page switch or a reload. */
    const JOB_KEY = 'dsh-image-studio-job'
    /** Whether the next run continues from the previous result. */
    const CHAIN_KEY = 'dsh-image-studio-chain'
    /** Whether a chained run resends the previous prompt. */
    const CARRY_KEY = 'dsh-image-studio-carry'
    /** Which conversation the page is showing. */
    const THREAD_KEY = 'dsh-image-studio-thread'

    const DICT = {
      zh: {
        panel: '生图工坊',
        title: '生图工坊',
        subtitle: '模型来自「设置 → 模型」里已添加的生图模型',
        imageModels: '生图模型',
        otherModels: '其它模型',
        model: '模型',
        prompt: '提示词',
        promptHint: '描述画面：主体、风格、光线、构图 · 粘贴或拖入图片即可图生图 · Enter 生成',
        negative: '负面词',
        negativeLabel: '负面提示词',
        negativeHint: '输入画面中不希望出现的元素，如：模糊、水印、多余手指…',
        reference: '参考图',
        addImage: '上传参考图（最多 4 张）',
        clearImage: '清空',
        removeImage: '移除参考图',
        dropHint: '松开鼠标即可添加为参考图（最多 4 张）',
        ratio: '画面比例',
        resolution: '分辨率',
        count: '张数',
        advanced: '更多参数',
        collapse: '收起参数',
        seed: '随机种子',
        seedPlaceholder: '留空随机',
        quality: '画质档位',
        format: '输出格式',
        protocol: '调用协议',
        customRatio: '自定义比例',
        probe: '模型探测',
        fixedByModel: '由模型固定',
        unsupported: '当前模型不支持',
        modelCaps: '模型特性',
        probeMeta: '查模型信息',
        probeSizes: '测尺寸 ×3',
        probing: '探测中…',
        endpoints: '端点类型',
        requested: '请求',
        actual: '实际',
        status: '状态',
        noCatalog: '该中转未披露模型元数据',
        catalogModels: '模型总数',
        generate: '生成',
        generating: '生成中…',
        generatingBanner: '正在生成图像',
        refresh: '刷新',
        reuse: '复用参数',
        copyPrompt: '复制提示词',
        open: '新窗口打开',
        download: '下载原图',
        zoom: '放大预览',
        close: '关闭',
        cancel: '取消',
        emptyTitle: '开始创作你的第一张作品',
        emptyBody: '选择模型并描述你想生成的画面，或点击下方灵感示例快速上手',
        emptyTipPaste: 'Ctrl+V 粘贴参考图',
        emptyTipDrop: '拖拽图片进入图生图',
        emptyTipEnter: 'Enter 发送 · Shift+Enter 换行',
        elapsed: '耗时',
        noModel: '请在「设置 → 模型」中添加模型',
        noKey: '未配置密钥',
        autoProtocol: '自动推断',
        limitedEdit: '当前模型不支持参考图，将按文生图生成',
        continueEdit: '继续修改',
        chain: '接上一张',
        chainOff: '独立生成',
        chainHint: '开启后，未手动上传参考图时自动以上一张成品继续修改',
        carry: '带原词',
        carryOff: '只发新词',
        carryHint: '接上一张时，将上一轮提示词一并附带以稳定主体',
        newThread: '新建会话',
        newThreadName: '新会话',
        threadsTitle: '历史会话',
        threadsEmpty: '暂无历史会话',
        threadTurns: '{n} 轮',
        deleteThread: '删除会话',
        deleteModalTitle: '删除该会话？',
        deleteModalBody: '将从侧边列表移除「{title}」，已生成的图片文件仍会安全保留在磁盘中。',
        deleteConfirm: '确认删除',
        toggleRail: '切换会话列表',
        railModelsReady: '已就绪 {n} 个生图模型',
        railNoModels: '尚未检测到生图模型',
        modeT2I: '文生图',
        modeI2I: '图生图',
        retryDownload: '手动重下',
        retrying: '正在下载…',
        copyLinks: '复制直链',
        copied: '已复制',
        retryHint: '上游已完成出图但下载中断，可直接重拉直链，无需重新计费生成',
        retryLinkCount: '{n} 条直链',
        toastPromptCopied: '已复制提示词',
        toastLinksCopied: '已复制图片直链',
        toastLoadedRef: '已将图片载入参考图，可继续输入修改描述',
        toastReused: '已填充该轮参数',
        toastThreadDeleted: '已移除会话',
        errPromptEmpty: '请先输入提示词',
        errReadRef: '读取该图片失败，请重试',
        errTimeout: '生成超时，请稍后刷新查看历史',
        probeHint: '如需实测不同比例的真实出图像素，点击「测尺寸 ×3」（将发起真实调用）',
        sample1Tag: '商业摄影',
        sample1Text: '极简磨砂玻璃香水瓶置于浅灰大理石台面，柔和侧逆光与细密水珠微距，克制高级的棚拍商业摄影质感',
        sample2Tag: '水彩建筑',
        sample2Text: '江南雨后青瓦白墙与拱桥水中倒影，通透水彩手绘插画风格，薄雾晨光，温润细腻的水彩纸纹理',
        sample3Tag: '电影感',
        sample3Text: '雨夜霓虹下的赛博小巷，潮湿石板路反射暖琥珀与冷青色灯牌，35mm 电影胶片颗粒与浅景深镜头',
        sample4Tag: '3D 角色',
        sample4Text: '戴着复古飞行员护目镜的柴犬机械师，精致柔和的 3D 工作室柔光渲染，毛发细节清晰，干净浅色背景',
      },
      en: {
        panel: 'Image Studio',
        title: 'Image Studio',
        subtitle: 'Models come from what you added under Settings → Models',
        imageModels: 'Image models',
        otherModels: 'Other models',
        model: 'Model',
        prompt: 'Prompt',
        promptHint: 'Describe subject, style, lighting · Paste or drop images for edit · Enter sends',
        negative: 'Negative',
        negativeLabel: 'Negative prompt',
        negativeHint: 'Elements to keep out of the image (e.g. blurry, watermark, extra fingers)…',
        reference: 'References',
        addImage: 'Upload reference images (up to 4)',
        clearImage: 'Clear',
        removeImage: 'Remove reference',
        dropHint: 'Drop images here to attach as references (up to 4)',
        ratio: 'Aspect ratio',
        resolution: 'Resolution',
        count: 'Count',
        advanced: 'More options',
        collapse: 'Fewer options',
        seed: 'Seed',
        seedPlaceholder: 'Random',
        quality: 'Quality',
        format: 'Format',
        protocol: 'Protocol',
        customRatio: 'Custom ratio',
        probe: 'Model probe',
        fixedByModel: 'Fixed by model',
        unsupported: 'Not supported by model',
        modelCaps: 'Capabilities',
        probeMeta: 'Model info',
        probeSizes: 'Test sizes ×3',
        probing: 'Probing…',
        endpoints: 'Endpoints',
        requested: 'Requested',
        actual: 'Actual',
        status: 'Status',
        noCatalog: 'This relay discloses no model metadata',
        catalogModels: 'Models listed',
        generate: 'Generate',
        generating: 'Generating…',
        generatingBanner: 'Generating image',
        refresh: 'Refresh',
        reuse: 'Reuse params',
        copyPrompt: 'Copy prompt',
        open: 'Open in tab',
        download: 'Download',
        zoom: 'Zoom',
        close: 'Close',
        cancel: 'Cancel',
        emptyTitle: 'Create your first image',
        emptyBody: 'Pick a model and describe the scene below, or click a starter prompt to begin',
        emptyTipPaste: 'Ctrl+V paste reference',
        emptyTipDrop: 'Drag & drop image-to-image',
        emptyTipEnter: 'Enter to send · Shift+Enter newline',
        elapsed: 'Elapsed',
        noModel: 'Configure a model under Settings → Models',
        noKey: 'No API key',
        autoProtocol: 'Auto',
        limitedEdit: 'This model ignores references and runs text-to-image',
        continueEdit: 'Keep editing',
        chain: 'Chain last',
        chainOff: 'Standalone',
        chainHint: 'Automatically use the previous output as reference when none is attached',
        carry: 'Carry prompt',
        carryOff: 'New words only',
        carryHint: 'Include the previous prompt when chaining edits to preserve subject identity',
        newThread: 'New session',
        newThreadName: 'New session',
        threadsTitle: 'Sessions',
        threadsEmpty: 'No sessions yet',
        threadTurns: '{n} runs',
        deleteThread: 'Delete session',
        deleteModalTitle: 'Delete this session?',
        deleteModalBody: 'Removes "{title}" from the list. Generated image files remain safe on disk.',
        deleteConfirm: 'Delete',
        toggleRail: 'Toggle session list',
        railModelsReady: '{n} image models ready',
        railNoModels: 'No image models configured',
        modeT2I: 'Text to Image',
        modeI2I: 'Image to Image',
        retryDownload: 'Retry download',
        retrying: 'Downloading…',
        copyLinks: 'Copy links',
        copied: 'Copied',
        retryHint: 'The upstream image succeeded but download failed; pull the links directly without regenerating',
        retryLinkCount: '{n} links',
        toastPromptCopied: 'Prompt copied',
        toastLinksCopied: 'Direct links copied',
        toastLoadedRef: 'Image attached as reference — describe your edits',
        toastReused: 'Parameters loaded into composer',
        toastThreadDeleted: 'Session removed',
        errPromptEmpty: 'Write a prompt first',
        errReadRef: 'Could not read image back',
        errTimeout: 'Generation timed out; refresh history shortly',
        probeHint: 'Click "Test sizes ×3" to verify actual rendered dimensions (makes live calls)',
        sample1Tag: 'Product',
        sample1Text: 'Minimal frosted glass perfume bottle on pale grey travertine stone, soft backlit studio light, crisp condensation droplets',
        sample2Tag: 'Watercolor',
        sample2Text: 'Rain-washed stone bridge and whitewashed roofs reflected in a quiet canal, translucent watercolor illustration, soft morning mist',
        sample3Tag: 'Cinematic',
        sample3Text: 'Rainy neon alley at dusk, wet cobblestones reflecting warm amber and cyan signs, 35mm film grain and shallow depth of field',
        sample4Tag: '3D Character',
        sample4Text: 'Shiba Inu mechanic wearing vintage brass aviator goggles, refined 3D studio lighting, crisp fur detail, clean neutral backdrop',
      },
    }

    /** Ratios the picker offers, in the user's preferred order. */
    const PRESET_RATIOS = ['1:1', '4:3', '3:2', '16:9', '9:16', '4:5', '3:4', '2:3', '21:9']

    /** Short use case shown beside each ratio in the picker. */
    const RATIO_LABELS = {
      zh: {
        '1:1': '方形 · 头像',
        '4:3': '相机 · PPT',
        '3:2': '单反 · 横版',
        '16:9': '宽屏 · 视频',
        '9:16': '竖屏 · 手机',
        '4:5': '竖版 · 满屏',
        '3:4': '小红书竖图',
        '2:3': '海报 · 摄影',
        '21:9': '电影宽幅',
      },
      en: {
        '1:1': 'Square',
        '4:3': 'Classic',
        '3:2': 'Photo',
        '16:9': 'Widescreen',
        '9:16': 'Vertical',
        '4:5': 'Portrait',
        '3:4': 'Social',
        '2:3': 'Poster',
        '21:9': 'Cinema',
      },
    }

    /** Language resolver that follows DSH locale preference when mounted. */
    let activeLang = String(typeof navigator === 'undefined' ? 'zh' : navigator.language ?? 'zh')
      .toLowerCase().startsWith('zh') ? 'zh' : 'en'
    const langListeners = new Set()

    function setActiveLang(next) {
      const normalized = String(next ?? '').toLowerCase().startsWith('en') ? 'en' : 'zh'
      if (normalized === activeLang) return
      activeLang = normalized
      for (const listener of langListeners) listener(normalized)
    }

    function useStudioLocale() {
      const [lang, setLang] = useState(activeLang)
      useEffect(() => {
        langListeners.add(setLang)
        if (lang !== activeLang) setLang(activeLang)
        return () => { langListeners.delete(setLang) }
      }, [lang])
      const t = useCallback((key, params) => {
        const table = DICT[lang] ?? DICT.zh
        let text = table[key] ?? DICT.zh[key] ?? key
        if (params !== undefined) {
          for (const [k, v] of Object.entries(params)) {
            text = text.replaceAll(`{${k}}`, String(v))
          }
        }
        return text
      }, [lang])
      return { lang, t }
    }

    /** App-wide toast channel mounted onto shell.overlay. */
    let toastSeq = 0
    const toastListeners = new Set()
    let currentToast = null

    function showToast(text, tone = 'success') {
      toastSeq += 1
      currentToast = { id: toastSeq, text, tone }
      for (const listener of toastListeners) listener(currentToast)
    }

    function dismissToast(id) {
      if (currentToast?.id !== id) return
      currentToast = null
      for (const listener of toastListeners) listener(null)
    }

    function ImageStudioToast() {
      const [toast, setToast] = useState(currentToast)
      useEffect(() => {
        toastListeners.add(setToast)
        return () => { toastListeners.delete(setToast) }
      }, [])
      if (toast === null) return null
      return h(Toast, {
        key: toast.id,
        text: toast.text,
        tone: toast.tone === 'success' ? 'success' : undefined,
        onDone: () => dismissToast(toast.id),
      })
    }

    /** Scoped stylesheet adhering strictly to DSW tokens, 0.5px borders, and light/dark parity. */
    const STUDIO_CSS = `
.dsh-img-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
}

/* Left session rail: aligned with AgentTeam and Knowledge Base rails. */
.dsh-img-rail {
  display: flex;
  flex: 0 0 256px;
  flex-direction: column;
  min-height: 0;
  border-right: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-img-rail[data-collapsed='true'] {
  display: none;
}

.dsh-img-rail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 28px 12px 14px 16px;
}

[data-platform='darwin'] .dsh-img-rail-head {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}

.dsh-img-rail-title {
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  font-size: 20px;
  font-weight: 500;
  line-height: 28px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-img-rail-subhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 12px 8px 16px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
}

.dsh-img-rail-count {
  font-variant-numeric: tabular-nums;
}

.dsh-img-rail-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 8px 12px;
  scrollbar-gutter: stable;
  --dsh-scrollbar-width: 9px;
  --dsh-scrollbar-thumb-border: 2px;
}

.dsh-img-thread-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.dsh-img-thread-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  border-radius: var(--dsw-radius-md);
  color: var(--dsw-alias-label-primary);
  transition: background 120ms ease;
}

.dsh-img-thread-row:hover {
  background: var(--dsw-specific-sidebar-nav-item-hover);
}

.dsh-img-thread-row[data-selected='true'],
.dsh-img-thread-row[data-selected='true']:hover {
  background: var(--dsw-specific-sidebar-nav-item-active);
}

.dsh-img-thread-btn {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 7px 8px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.dsh-img-thread-btn:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}

.dsh-img-thread-thumb {
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: var(--dsw-radius-sm);
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-interactive-bg-hover);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-img-thread-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.dsh-img-thread-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dsh-img-thread-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
}

.dsh-img-thread-meta {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-img-thread-row[data-selected='true'] .dsh-img-thread-meta {
  color: var(--dsw-alias-label-secondary);
}

.dsh-img-thread-del {
  flex: none;
  margin-right: 4px;
  opacity: 0;
  transition: opacity 120ms ease;
}

.dsh-img-thread-row:hover .dsh-img-thread-del,
.dsh-img-thread-row:focus-within .dsh-img-thread-del {
  opacity: 1;
}

.dsh-img-rail-empty {
  margin: 0;
  padding: 28px 12px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12.5px;
  line-height: 20px;
  text-align: center;
}

.dsh-img-rail-foot {
  margin: 0;
  padding: 12px 16px 14px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
}

/* Main creative pane. */
.dsh-img-pane {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.dsh-img-pane-head {
  flex: none;
  padding: 24px clamp(18px, 3vw, 32px) 14px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}

[data-platform='darwin'] .dsh-img-pane-head {
  padding-top: calc(24px + var(--dsh-frame-top-clearance, 0px));
}

.dsh-img-pane-head-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
}

.dsh-img-pane-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-img-pane-title {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
}

.dsh-img-pane-right {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
}

/* Stream scroll region. */
.dsh-img-stream {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  padding: 20px clamp(18px, 3vw, 32px) 16px;
  scrollbar-gutter: stable;
  --dsh-scrollbar-width: 9px;
  --dsh-scrollbar-thumb-border: 2px;
}

.dsh-img-stream-inner {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
}

/* Empty welcome canvas. */
.dsh-img-empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 24px 8px 16px;
  text-align: center;
}

.dsh-img-empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
  color: var(--dsw-alias-state-business-primary);
}

.dsh-img-empty h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  line-height: 26px;
  color: var(--dsw-alias-label-primary);
}

.dsh-img-empty-sub {
  max-width: 500px;
  margin: -4px 0 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-img-samples {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  width: 100%;
  max-width: 720px;
  margin-top: 8px;
}

.dsh-img-sample {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 13px 15px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 140ms ease, background 140ms ease;
}

.dsh-img-sample:hover {
  border-color: var(--dsw-alias-border-l4);
  background: var(--dsw-alias-interactive-bg-hover);
}

.dsh-img-sample:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

.dsh-img-sample-text {
  display: -webkit-box;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 19px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.dsh-img-tips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
}

.dsh-img-tip {
  padding: 3px 10px;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  line-height: 18px;
}

/* Conversation turn: user prompt bubble + gallery showcase. */
.dsh-img-turn {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dsh-img-bubble-row {
  display: flex;
  justify-content: flex-end;
}

.dsh-img-bubble-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  max-width: min(82%, 680px);
}

.dsh-img-bubble {
  padding: 10px 14px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: 16px 16px 4px 16px;
  background: var(--dsw-alias-settings-card-fill);
  color: var(--dsw-alias-label-primary);
  font-size: 13.5px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.dsh-img-bubble-meta {
  font-size: 11.5px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-img-gallery {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
}

.dsh-img-gallery[data-single='true'] {
  grid-template-columns: minmax(0, 560px);
}

.dsh-img-card {
  margin: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
  transition: border-color 140ms ease;
}

.dsh-img-card:hover {
  border-color: var(--dsw-alias-border-l4);
}

.dsh-img-card-stage {
  position: relative;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-img-card-zoom {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
  line-height: 0;
}

.dsh-img-card-zoom:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}

.dsh-img-card-zoom img {
  display: block;
  width: 100%;
  height: auto;
  max-height: 540px;
  object-fit: contain;
  transition: transform 220ms ease;
}

.dsh-img-card:hover .dsh-img-card-zoom img {
  transform: scale(1.015);
}

.dsh-img-card-overlay {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: var(--dsw-radius-md);
  background: rgba(15, 18, 24, 0.72);
  backdrop-filter: blur(8px);
  opacity: 0;
  transition: opacity 150ms ease;
}

.dsh-img-card:hover .dsh-img-card-overlay,
.dsh-img-card:focus-within .dsh-img-card-overlay {
  opacity: 1;
}

.dsh-img-overlay-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: rgba(255, 255, 255, 0.92);
  text-decoration: none;
  cursor: pointer;
  transition: background 120ms ease;
}

.dsh-img-overlay-btn:hover {
  background: rgba(255, 255, 255, 0.16);
}

.dsh-img-card-foot {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  font-size: 11.5px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}

.dsh-img-card-dims {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-img-card-link {
  color: var(--dsw-alias-state-business-primary);
  text-decoration: none;
  flex: none;
}

.dsh-img-card-link:hover {
  text-decoration: underline;
}

.dsh-img-turn-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.dsh-img-turn-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}

.dsh-img-turn-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

/* Pending generation card. */
.dsh-img-pending {
  max-width: 440px;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
}

.dsh-img-pending-canvas {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 220px;
  max-height: 360px;
  width: 100%;
  background-color: var(--dsw-alias-bg-layer-1);
  background-image: linear-gradient(
    110deg,
    transparent 20%,
    var(--dsw-alias-interactive-bg-hover) 46%,
    transparent 72%
  );
  background-size: 240% 100%;
  background-repeat: no-repeat;
  animation: dsh-img-shimmer 1.6s ease-in-out infinite;
}

.dsh-img-pending-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-alias-settings-card-fill);
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 18px;
}

.dsh-img-pending-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 14px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}

/* Probe report & recovery/error notices. */
.dsh-img-probe {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
}

.dsh-img-probe-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-img-probe-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
}

.dsh-img-probe-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 6px 10px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-img-failed {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border: 0.5px solid var(--dsw-alias-state-warn-primary);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-state-warn-tertiary);
}

.dsh-img-failed-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-state-warn-label);
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
}

.dsh-img-failed-urls {
  max-height: 68px;
  overflow: auto;
  padding: 8px 10px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.5;
  word-break: break-all;
}

.dsh-img-failed-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dsh-img-error {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border: 0.5px solid var(--dsw-alias-state-error-primary);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-state-error-secondary);
  color: var(--dsw-alias-state-error-primary);
  font-size: 12.5px;
  line-height: 1.55;
  word-break: break-word;
}

/* Bottom studio composer dock. */
.dsh-img-composer-wrap {
  flex: none;
  padding: 8px clamp(18px, 3vw, 32px) 18px;
}

.dsh-img-composer {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: 12px 14px 10px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
  transition: border-color 140ms ease;
}

.dsh-img-composer[data-focused='true'] {
  border-color: var(--dsw-alias-border-l4);
}

.dsh-img-composer[data-dragging='true'] {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-state-business-tertiary);
}

.dsh-img-drop-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px dashed var(--dsw-alias-state-business-primary);
  border-radius: var(--dsw-radius-md);
  color: var(--dsw-alias-state-business-primary);
  font-size: 12.5px;
  font-weight: 500;
}

.dsh-img-refs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.dsh-img-ref-item {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: var(--dsw-radius-md);
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-img-ref-item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.dsh-img-ref-remove {
  position: absolute;
  top: 3px;
  right: 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  corner-shape: round;
  background: rgba(15, 18, 24, 0.72);
  color: #fff;
  cursor: pointer;
}

.dsh-img-ref-remove:hover {
  background: rgba(15, 18, 24, 0.9);
}

.dsh-img-prompt {
  box-sizing: border-box;
  width: 100%;
  min-height: 54px;
  max-height: 180px;
  padding: 2px;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.6;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-img-prompt::placeholder {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-img-neg-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dsh-img-neg-input {
  flex: 1;
  min-width: 0;
}

.dsh-img-advanced {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}

.dsh-img-adv-grid {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
}

.dsh-img-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.dsh-img-field-label {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  font-weight: 500;
  line-height: 16px;
}

.dsh-img-select,
.dsh-img-input-sm {
  box-sizing: border-box;
  height: 30px;
  padding: 0 9px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
  line-height: 28px;
  color-scheme: light;
}

[data-ds-dark-theme] .dsh-img-select,
[data-ds-dark-theme] .dsh-img-input-sm {
  color-scheme: dark;
}

.dsh-img-select option,
.dsh-img-select optgroup {
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
}

.dsh-img-select:hover:not(:disabled),
.dsh-img-input-sm:hover:not(:disabled) {
  border-color: var(--dsw-alias-border-l4);
}

.dsh-img-select:focus-visible,
.dsh-img-input-sm:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}

.dsh-img-select:disabled,
.dsh-img-input-sm:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-img-adv-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.dsh-img-caps {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-img-probe-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dsh-img-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 8px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}

.dsh-img-toolbar-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.dsh-img-toolbar-sep {
  width: 0.5px;
  height: 16px;
  margin: 0 2px;
  background: var(--dsw-alias-border-l2);
}

.dsh-img-model-select {
  max-width: 230px;
}

.dsh-img-ratio-select {
  max-width: 162px;
}

.dsh-img-file-input {
  display: none;
}

.dsh-img-modal {
  width: min(440px, 100%);
}

.dsh-img-modal-body {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}

/* Fullscreen Lightbox. */
.dsh-img-lightbox {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  background: rgba(8, 10, 14, 0.86);
  backdrop-filter: blur(12px);
  color: rgba(255, 255, 255, 0.92);
}

.dsh-img-lb-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  flex: none;
}

.dsh-img-lb-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.78);
  font-variant-numeric: tabular-nums;
}

.dsh-img-lb-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dsh-img-lb-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 11px;
  border: 0.5px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--dsw-radius-md);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.92);
  font-family: inherit;
  font-size: 12px;
  text-decoration: none;
  cursor: pointer;
  transition: background 120ms ease;
}

.dsh-img-lb-btn:hover {
  background: rgba(255, 255, 255, 0.16);
}

.dsh-img-lb-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 64px 16px;
  cursor: zoom-out;
}

.dsh-img-lb-stage img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: var(--dsw-radius-lg);
  cursor: default;
}

.dsh-img-lb-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 0.5px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  corner-shape: round;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  transition: background 120ms ease;
}

.dsh-img-lb-arrow:hover {
  background: rgba(255, 255, 255, 0.22);
}

.dsh-img-lb-thumbs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 20px 18px;
  flex: none;
}

.dsh-img-lb-thumb {
  width: 48px;
  height: 48px;
  padding: 0;
  border: 1.5px solid transparent;
  border-radius: var(--dsw-radius-sm);
  overflow: hidden;
  background: rgba(255, 255, 255, 0.08);
  opacity: 0.6;
  cursor: pointer;
  transition: opacity 120ms ease, border-color 120ms ease;
}

.dsh-img-lb-thumb[data-active='true'],
.dsh-img-lb-thumb:hover {
  opacity: 1;
}

.dsh-img-lb-thumb[data-active='true'] {
  border-color: #fff;
}

.dsh-img-lb-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@keyframes dsh-img-shimmer {
  0% { background-position: 180% 0; }
  100% { background-position: -80% 0; }
}

@media (max-width: 780px) {
  .dsh-img-rail {
    flex-basis: 212px;
  }

  .dsh-img-samples {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .dsh-img-rail {
    position: absolute;
    inset: 0 auto 0 0;
    z-index: 30;
    width: 248px;
  }

  .dsh-img-card-overlay {
    opacity: 1;
  }
}

@media (hover: none) {
  .dsh-img-thread-del,
  .dsh-img-card-overlay {
    opacity: 1;
  }
}
`

    /**
     * Accept a free-form ratio typed by the user, half-width or full-width colon.
     * @param text - what sits in the custom-ratio box.
     * @returns the normalized `a:b` text, or undefined when it is not a ratio.
     */
    function parseRatio(text) {
      const match = /^\s*(\d+(?:\.\d+)?)\s*[:：/]\s*(\d+(?:\.\d+)?)\s*$/.exec(String(text ?? ''))
      if (match === null) return undefined
      const width = Number(match[1])
      const height = Number(match[2])
      return width > 0 && height > 0 ? `${width}:${height}` : undefined
    }

    /** Convert an `a:b` aspect into a CSS `aspect-ratio` value bounded for preview ergonomics. */
    function previewAspect(aspect) {
      const match = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(String(aspect ?? ''))
      if (match === null) return '1 / 1'
      const w = Number(match[1])
      const hVal = Number(match[2])
      if (!(w > 0 && hVal > 0)) return '1 / 1'
      const ratio = Math.min(2.2, Math.max(0.55, w / hVal))
      return `${ratio.toFixed(3)} / 1`
    }

    /** Format an ISO timestamp into a compact localized short time. */
    function formatShortTime(iso, lang) {
      if (typeof iso !== 'string' || iso.length === 0) return ''
      const date = new Date(iso)
      if (Number.isNaN(date.getTime())) return ''
      const now = new Date()
      const sameDay = date.getFullYear() === now.getFullYear()
        && date.getMonth() === now.getMonth()
        && date.getDate() === now.getDate()
      try {
        return sameDay
          ? date.toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-US', { hour: '2-digit', minute: '2-digit' })
          : date.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', { month: 'numeric', day: 'numeric' })
      } catch {
        return ''
      }
    }

    /** Extract a clean filename for download attributes. */
    function downloadFileName(image) {
      const raw = String(image?.name ?? 'image.png')
      const parts = raw.split('/')
      return parts[parts.length - 1] || 'image.png'
    }

    /**
     * Read one served image back into a data URL, so a finished picture can be
     * handed to the next run as a reference image.
     */
    async function imageToDataURL(url) {
      try {
        const response = await fetch(url, { credentials: 'include' })
        if (!response.ok) return undefined
        const blob = await response.blob()
        return await new Promise((accept) => {
          const reader = new FileReader()
          reader.onload = () => { accept(String(reader.result)) }
          reader.onerror = () => { accept(undefined) }
          reader.readAsDataURL(blob)
        })
      } catch {
        return undefined
      }
    }

    /** Copy text to the clipboard safely. */
    async function copyText(text) {
      if (typeof text !== 'string' || text.length === 0) return false
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        return false
      }
    }

    /** Poll one background job until it settles. */
    async function awaitJob(jobId, timeoutText) {
      for (let attempt = 0; attempt < 400; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 1200))
        let body
        try {
          const response = await fetch(`${API}/job?id=${encodeURIComponent(jobId)}`, { credentials: 'include' })
          body = await response.json()
        } catch {
          continue
        }
        if (!body.ok) throw new Error(body.error?.message ?? 'job lookup failed')
        if (body.job.status === 'succeeded') return body.job.record ?? null
        if (body.job.status === 'failed') {
          const failure = new Error(body.job.error ?? 'generation failed')
          if (Array.isArray(body.job.urls) && body.job.urls.length > 0) {
            failure.urls = body.job.urls
            failure.jobId = jobId
          }
          throw failure
        }
      }
      throw new Error(timeoutText)
    }

    /** One generated image card with hover action bar and clean metadata footer. */
    function ImageCard({ image, t, onOpen, onEditImage }) {
      const dims = image.actualWidth != null && image.actualHeight != null
        ? `${image.actualWidth}×${image.actualHeight}`
        : image.name
      const sizeLabel = typeof image.bytes === 'number' && image.bytes > 0 ? fileSizeText(image.bytes) : ''
      const fileName = downloadFileName(image)

      return h('figure', { className: 'dsh-img-card' },
        h('div', { className: 'dsh-img-card-stage' },
          h('button', {
            type: 'button',
            className: 'dsh-img-card-zoom',
            'aria-label': t('zoom'),
            onClick: onOpen,
          },
            h('img', { src: image.url, alt: '', loading: 'lazy' })),
          h('div', { className: 'dsh-img-card-overlay' },
            h(Tooltip, { label: t('zoom'), side: 'top', portal: true },
              h('button', {
                type: 'button',
                className: 'dsh-img-overlay-btn',
                'aria-label': t('zoom'),
                onClick: onOpen,
              }, h(IconFullscreenOutlineRegular, { size: 15 }))),
            h(Tooltip, { label: t('continueEdit'), side: 'top', portal: true },
              h('button', {
                type: 'button',
                className: 'dsh-img-overlay-btn',
                'aria-label': t('continueEdit'),
                onClick: onEditImage,
              }, h(IconEditOutlineRegular, { size: 15 }))),
            h(Tooltip, { label: t('download'), side: 'top', portal: true },
              h('a', {
                href: image.url,
                download: fileName,
                className: 'dsh-img-overlay-btn',
                'aria-label': t('download'),
              }, h(IconDownloadOutlineRegular, { size: 15 }))),
            h(Tooltip, { label: t('open'), side: 'top', portal: true },
              h('a', {
                href: image.url,
                target: '_blank',
                rel: 'noreferrer',
                className: 'dsh-img-overlay-btn',
                'aria-label': t('open'),
              }, h(IconRightUpOutlineRegular, { size: 15 }))))),
        h('figcaption', { className: 'dsh-img-card-foot' },
          h('span', { className: 'dsh-img-card-dims' }, sizeLabel ? `${dims} · ${sizeLabel}` : dims),
          h('a', {
            href: image.url,
            download: fileName,
            className: 'dsh-img-card-link',
          }, t('download'))))
    }

    /** Fullscreen Lightbox with keyboard navigation, download, edit-from-image, and thumbnails. */
    function Lightbox({ images, index, record, t, onClose, onStep, onJump, onEditImage }) {
      useEffect(() => {
        const onKey = (event) => {
          if (event.key === 'Escape') onClose()
          else if (event.key === 'ArrowRight') onStep(1)
          else if (event.key === 'ArrowLeft') onStep(-1)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose, onStep])

      const image = images[index]
      if (image === undefined) return null
      const dims = image.actualWidth != null && image.actualHeight != null
        ? `${image.actualWidth}×${image.actualHeight}`
        : ''
      const fileName = downloadFileName(image)

      return h('div', {
        className: 'dsh-img-lightbox',
        role: 'dialog',
        'aria-modal': true,
        'aria-label': t('zoom'),
      },
        h('div', { className: 'dsh-img-lb-top' },
          h('div', { className: 'dsh-img-lb-info' },
            h('span', null, `${index + 1} / ${images.length}`),
            dims ? h('span', null, dims) : null,
            record?.model ? h('span', null, record.model) : null),
          h('div', { className: 'dsh-img-lb-actions' },
            record !== undefined
              ? h('button', {
                type: 'button',
                className: 'dsh-img-lb-btn',
                onClick: () => { onEditImage(record, index); onClose() },
              }, h(IconEditOutlineRegular, { size: 14 }), t('continueEdit'))
              : null,
            h('a', {
              href: image.url,
              download: fileName,
              className: 'dsh-img-lb-btn',
            }, h(IconDownloadOutlineRegular, { size: 14 }), t('download')),
            h('a', {
              href: image.url,
              target: '_blank',
              rel: 'noreferrer',
              className: 'dsh-img-lb-btn',
            }, h(IconRightUpOutlineRegular, { size: 14 }), t('open')),
            h('button', {
              type: 'button',
              className: 'dsh-img-lb-btn',
              'aria-label': t('close'),
              onClick: onClose,
            }, h(IconCloseOutlineRegular, { size: 14 })))),
        h('div', { className: 'dsh-img-lb-stage', onClick: onClose },
          h('img', {
            src: image.url,
            alt: '',
            onClick: (event) => event.stopPropagation(),
          }),
          images.length > 1
            ? h('button', {
              type: 'button',
              className: 'dsh-img-lb-arrow',
              style: { left: 16 },
              'aria-label': 'Previous',
              onClick: (event) => { event.stopPropagation(); onStep(-1) },
            }, '‹')
            : null,
          images.length > 1
            ? h('button', {
              type: 'button',
              className: 'dsh-img-lb-arrow',
              style: { right: 16 },
              'aria-label': 'Next',
              onClick: (event) => { event.stopPropagation(); onStep(1) },
            }, '›')
            : null),
        images.length > 1
          ? h('div', { className: 'dsh-img-lb-thumbs' },
            images.map((item, pos) => h('button', {
              key: pos,
              type: 'button',
              className: 'dsh-img-lb-thumb',
              'data-active': pos === index ? 'true' : undefined,
              onClick: () => onJump(pos),
            }, h('img', { src: item.url, alt: '' }))))
          : null)
    }

    /** Model capability probe report card. */
    function ProbeCard({ probe, t }) {
      const attempts = Array.isArray(probe.attempts) ? probe.attempts : []
      return h('div', { className: 'dsh-img-probe' },
        h('div', { className: 'dsh-img-probe-head' },
          h(Tag, { tone: 'info' }, `${t('probe')} · ${probe.provider}/${probe.model}`),
          probe.protocol ? h(Tag, { tone: 'neutral' }, probe.protocol) : null,
          h('span', null, `${t('catalogModels')} ${probe.modelCount ?? '—'}`),
          h('span', null, `${t('endpoints')} ${probe.endpointTypes === null ? '—' : probe.endpointTypes.join(' / ')}`),
          probe.baseURL ? h('span', null, probe.baseURL) : null,
          probe.catalogError !== null
            ? h(Tag, { tone: 'warning' }, String(probe.catalogError).slice(0, 120))
            : null,
          probe.catalogEntry === null && probe.catalogError === null
            ? h(Tag, { tone: 'warning' }, t('noCatalog'))
            : null),
        attempts.length === 0
          ? h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('probeHint'))
          : h('div', { className: 'dsh-img-probe-rows' },
            attempts.map((attempt) => h('div', { key: attempt.size, className: 'dsh-img-probe-row' },
              h('span', { style: { minWidth: 108 } }, `${t('requested')} ${attempt.size}`),
              h(Tag, { tone: attempt.status === 200 ? 'success' : 'danger' }, String(attempt.status)),
              h('span', { style: { minWidth: 118 } },
                attempt.actualWidth === null
                  ? '—'
                  : `${t('actual')} ${attempt.actualWidth}×${attempt.actualHeight}`),
              h('span', { style: { minWidth: 64, color: 'var(--dsw-alias-label-tertiary)' } }, `${attempt.ms}ms`),
              attempt.error === null
                ? null
                : h('span', {
                  style: { flex: 1, color: 'var(--dsw-alias-state-error-primary)', wordBreak: 'break-word' },
                }, attempt.error.slice(0, 160))))))
    }

    /** One completed generation turn: user prompt bubble + gallery stage + metadata/action bar. */
    function RunRow({ record, t, onReuse, onContinue, onCopyPrompt, onOpen }) {
      if (record.kind === 'probe') return h(ProbeCard, { probe: record.probe, t })
      const images = Array.isArray(record.images) ? record.images : []
      const modeLabel = record.mode === 'edit' || record.mode === 'image-to-image'
        ? t('modeI2I')
        : t('modeT2I')

      return h('article', { className: 'dsh-img-turn' },
        h('div', { className: 'dsh-img-bubble-row' },
          h('div', { className: 'dsh-img-bubble-wrap' },
            h('div', { className: 'dsh-img-bubble' }, record.prompt))),
        images.length > 0
          ? h('div', {
            className: 'dsh-img-gallery',
            'data-single': images.length === 1 ? 'true' : undefined,
          }, images.map((image, index) => h(ImageCard, {
            key: index,
            image,
            t,
            onOpen: () => onOpen(record, images, index),
            onEditImage: () => onContinue(record, index),
          })))
          : null,
        h('div', { className: 'dsh-img-turn-bar' },
          h('div', { className: 'dsh-img-turn-meta' },
            h(Tag, { tone: 'info' }, record.model),
            record.aspect ? h(Tag, { tone: 'neutral' }, record.aspect) : null,
            h('span', null, modeLabel),
            record.width && record.height ? h('span', null, `${record.width}×${record.height}`) : null,
            record.seed !== null && record.seed !== undefined ? h('span', null, `seed ${record.seed}`) : null,
            h('span', null, `${t('elapsed')} ${((record.elapsedMs ?? 0) / 1000).toFixed(1)}s`)),
          h('div', { className: 'dsh-img-turn-actions' },
            images.length > 0
              ? h(Button, {
                variant: 'outline',
                size: 'sm',
                icon: h(IconEditOutlineRegular, { size: 14 }),
                onClick: () => onContinue(record, 0),
              }, t('continueEdit'))
              : null,
            h(Button, {
              variant: 'ghost',
              size: 'sm',
              icon: h(IconRefreshOutlineRegular, { size: 14 }),
              onClick: () => onReuse(record),
            }, t('reuse')),
            h(Tooltip, { label: t('copyPrompt'), side: 'top', portal: true },
              h(Button, {
                variant: 'ghost',
                size: 'sm',
                'aria-label': t('copyPrompt'),
                icon: h(IconCopyOutlineRegular, { size: 14 }),
                onClick: () => onCopyPrompt(record.prompt),
              })))))
    }

    /** Right-aligned prompt bubble shown immediately on submission. */
    function UserBubble({ record }) {
      const meta = [record.providerName ?? record.provider, record.model, record.aspect, record.resolution]
        .filter((part) => typeof part === 'string' && part.length > 0)
        .join(' · ')
      return h('div', { className: 'dsh-img-bubble-row' },
        h('div', { className: 'dsh-img-bubble-wrap' },
          h('div', { className: 'dsh-img-bubble' }, record.prompt),
          meta ? h('div', { className: 'dsh-img-bubble-meta' }, meta) : null))
    }

    /** Aspect-aware skeleton placeholder while a generation job is running. */
    function PendingCard({ pending, t }) {
      const seconds = Math.max(0, Math.floor((Date.now() - pending.startedAt) / 1000))
      return h('div', { className: 'dsh-img-pending', role: 'status' },
        h('div', {
          className: 'dsh-img-pending-canvas',
          style: { aspectRatio: previewAspect(pending.aspect) },
        },
          h('div', { className: 'dsh-img-pending-label' },
            h(StateDot, { state: 'ongoing', size: 14 }),
            h('span', null, `${t('generatingBanner')}…`))),
        h('div', { className: 'dsh-img-pending-foot' },
          h('span', null, [pending.model, pending.aspect, pending.resolution].filter(Boolean).join(' · ')),
          h('span', null, `${seconds}s`)))
    }

    /** Recovery card when upstream produced direct image URLs but local download was interrupted. */
    function FailedCard({ failed, retrying, copied, t, onRetry, onCopy }) {
      if (failed === null) return null
      const count = Array.isArray(failed.urls) ? failed.urls.length : 0
      return h('div', { className: 'dsh-img-failed', role: 'alert' },
        h('div', { className: 'dsh-img-failed-title' },
          h(IconWarningOutlineRegular, { size: 16 }),
          h('span', null, `${t('retryHint')}（${t('retryLinkCount', { n: count })}）`)),
        h('div', { className: 'dsh-img-failed-urls' }, failed.urls.join('\n')),
        h('div', { className: 'dsh-img-failed-actions' },
          h(Button, {
            variant: 'primary',
            size: 'sm',
            disabled: retrying,
            icon: retrying ? h(StateDot, { state: 'ongoing', size: 13 }) : h(IconDownloadOutlineRegular, { size: 14 }),
            onClick: () => onRetry(failed),
          }, retrying ? t('retrying') : t('retryDownload')),
          h(Button, {
            variant: 'outline',
            size: 'sm',
            icon: h(copied ? IconCheckOutlineRegular : IconCopyOutlineRegular, { size: 14 }),
            onClick: () => onCopy(failed.urls),
          }, copied ? t('copied') : t('copyLinks'))))
    }

    /** Welcome canvas shown on a fresh session before any images are generated. */
    function EmptyState({ t, onPickPrompt }) {
      const samples = [
        { tag: t('sample1Tag'), text: t('sample1Text') },
        { tag: t('sample2Tag'), text: t('sample2Text') },
        { tag: t('sample3Tag'), text: t('sample3Text') },
        { tag: t('sample4Tag'), text: t('sample4Text') },
      ]
      return h('section', { className: 'dsh-img-empty', 'aria-labelledby': 'dsh-img-empty-title' },
        h('div', { className: 'dsh-img-empty-icon', 'aria-hidden': true },
          h(IconSparkleRegular, { size: 26 })),
        h('h2', { id: 'dsh-img-empty-title' }, t('emptyTitle')),
        h('p', { className: 'dsh-img-empty-sub' }, t('emptyBody')),
        h('div', { className: 'dsh-img-samples' },
          samples.map((sample, index) => h('button', {
            key: index,
            type: 'button',
            className: 'dsh-img-sample',
            onClick: () => onPickPrompt(sample.text),
          },
            h(Tag, { tone: 'neutral' }, sample.tag),
            h('span', { className: 'dsh-img-sample-text' }, sample.text)))),
        h('div', { className: 'dsh-img-tips' },
          h('span', { className: 'dsh-img-tip' }, t('emptyTipPaste')),
          h('span', { className: 'dsh-img-tip' }, t('emptyTipDrop')),
          h('span', { className: 'dsh-img-tip' }, t('emptyTipEnter'))))
    }

    /** Left visual session rail. */
    function ThreadRail({
      threads, threadId, collapsed, imageModelCount, lang, t,
      onSelect, onCreate, onRequestDelete, onRefresh,
    }) {
      const hasCurrent = threads.some((row) => row.id === threadId)
      const list = hasCurrent
        ? threads
        : [{ id: threadId, title: t('newThreadName'), count: 0, lastImage: null, updatedAt: null, draft: true }, ...threads]

      return h('aside', {
        className: 'dsh-img-rail',
        'data-collapsed': collapsed ? 'true' : undefined,
        'aria-label': t('threadsTitle'),
      },
        h('header', { className: 'dsh-img-rail-head' },
          h('h1', { id: 'dsh-img-studio-title', className: 'dsh-img-rail-title' }, t('title')),
          h(Tooltip, { label: t('newThread'), side: 'bottom', portal: true },
            h(Button, {
              variant: 'ghost',
              size: 'sm',
              icon: h(IconPlusOutlineRegular, { size: 16 }),
              'aria-label': t('newThread'),
              onClick: onCreate,
            }))),
        h('div', { className: 'dsh-img-rail-subhead' },
          h('span', null, t('threadsTitle')),
          h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: 4 } },
            h('span', { className: 'dsh-img-rail-count' }, String(threads.length)),
            h(Tooltip, { label: t('refresh'), side: 'bottom', portal: true },
              h(Button, {
                variant: 'ghost',
                size: 'sm',
                icon: h(IconRefreshOutlineRegular, { size: 13 }),
                'aria-label': t('refresh'),
                onClick: onRefresh,
              })))),
        h('div', { className: 'dsh-img-rail-scroll' },
          list.length === 0
            ? h('p', { className: 'dsh-img-rail-empty' }, t('threadsEmpty'))
            : h('ul', { className: 'dsh-img-thread-list' },
              list.map((row) => {
                const selected = row.id === threadId
                const shortTime = formatShortTime(row.updatedAt, lang)
                const meta = row.draft
                  ? t('newThreadName')
                  : [t('threadTurns', { n: row.count }), shortTime].filter(Boolean).join(' · ')
                return h('li', {
                  key: row.id,
                  className: 'dsh-img-thread-row',
                  'data-selected': selected ? 'true' : undefined,
                },
                  h('button', {
                    type: 'button',
                    className: 'dsh-img-thread-btn',
                    'aria-pressed': selected,
                    onClick: () => onSelect(row.id),
                  },
                    h('span', { className: 'dsh-img-thread-thumb', 'aria-hidden': true },
                      row.lastImage
                        ? h('img', { src: row.lastImage, alt: '', loading: 'lazy' })
                        : h(IconSparkleRegular, { size: 16 })),
                    h('span', { className: 'dsh-img-thread-info' },
                      h('span', { className: 'dsh-img-thread-name' }, row.title),
                      h('span', { className: 'dsh-img-thread-meta' }, meta))),
                  !row.draft
                    ? h(Tooltip, { label: t('deleteThread'), side: 'right', portal: true },
                      h(Button, {
                        variant: 'ghost',
                        size: 'sm',
                        className: 'dsh-img-thread-del',
                        icon: h(IconTrashOutlineRegular, { size: 14 }),
                        'aria-label': t('deleteThread'),
                        onClick: () => onRequestDelete(row),
                      }))
                    : null)
              }))),
        h('p', { className: 'dsh-img-rail-foot' },
          imageModelCount > 0
            ? t('railModelsReady', { n: imageModelCount })
            : t('railNoModels')))
    }

    /** The initial form state. */
    const initialState = {
      protocol: 'auto',
      providerId: '',
      model: '',
      prompt: '',
      negativePrompt: '',
      aspect: '1:1',
      customAspect: '',
      resolution: '1K',
      count: 1,
      seed: '',
      quality: '',
      outputFormat: 'png',
      references: [],
    }

    /** Main Image Studio workspace page. */
    function ImageStudioPage() {
      const { lang, t } = useStudioLocale()
      const [catalog, setCatalog] = useState(null)
      const [form, setForm] = useState(initialState)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)
      const [failed, setFailed] = useState(null)
      const [retrying, setRetrying] = useState(false)
      const [copied, setCopied] = useState(false)
      const [records, setRecords] = useState([])
      const [threadId, setThreadId] = useState(() => {
        try { return localStorage.getItem(THREAD_KEY) ?? 'main' } catch { return 'main' }
      })
      const [threads, setThreads] = useState([])
      const [deleteTarget, setDeleteTarget] = useState(null)
      const [railCollapsed, setRailCollapsed] = useState(false)
      const [viewer, setViewer] = useState(null)
      const activeThreadRef = useRef(threadId)
      const [showAdvanced, setShowAdvanced] = useState(false)
      const [showNegative, setShowNegative] = useState(false)
      const [probing, setProbing] = useState(false)
      const [focused, setFocused] = useState(false)
      const [dragging, setDragging] = useState(false)
      const dragDepthRef = useRef(0)
      const [pending, setPending] = useState(null)
      const [chain, setChain] = useState(() => {
        try { return localStorage.getItem(CHAIN_KEY) !== 'off' } catch { return true }
      })
      const [carry, setCarry] = useState(() => {
        try { return localStorage.getItem(CARRY_KEY) === 'on' } catch { return false }
      })
      const [, setTick] = useState(0)
      const streamRef = useRef(null)
      const promptRef = useRef(null)
      const fileInput = useRef(null)

      const patch = useCallback((next) => { setForm((current) => ({ ...current, ...next })) }, [])

      const stickRef = useRef(true)

      const scrollToBottom = useCallback(() => {
        const node = streamRef.current
        if (node === null || !stickRef.current) return
        node.scrollTop = node.scrollHeight
      }, [])

      const onStreamScroll = useCallback(() => {
        const node = streamRef.current
        if (node === null) return
        stickRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 90
      }, [])

      // Keep textarea height comfortable as the prompt grows.
      useEffect(() => {
        const el = promptRef.current
        if (el === null) return
        el.style.height = 'auto'
        el.style.height = `${Math.min(180, Math.max(54, el.scrollHeight))}px`
      }, [form.prompt])

      const loadCatalog = useCallback(async () => {
        setError(null)
        try {
          const response = await fetch(`${API}/catalog`, { credentials: 'include' })
          const body = await response.json()
          if (!body.ok) throw new Error(body.error?.message ?? 'catalog read failed')
          setCatalog(body)
          setForm((current) => {
            const provider = body.providers.find((row) => row.id === current.providerId)
              ?? body.providers.find((row) => row.hasKey && row.imageHint)
              ?? body.providers.find((row) => row.hasKey)
              ?? body.providers.find((row) => row.imageHint)
              ?? body.providers[0]
            const model = provider?.models.some((row) => row.id === current.model)
              ? current.model
              : provider?.models[0]?.id ?? ''
            return { ...current, providerId: provider?.id ?? '', model }
          })
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
        }
      }, [])

      const loadThreads = useCallback(async () => {
        try {
          const response = await fetch(`${API}/threads`, { credentials: 'include' })
          const body = await response.json()
          if (body.ok) setThreads(Array.isArray(body.threads) ? body.threads : [])
        } catch { /* keep current list */ }
      }, [])

      const loadHistory = useCallback(async (thread) => {
        const target = typeof thread === 'string' && thread.length > 0 ? thread : 'main'
        try {
          const response = await fetch(
            `${API}/history?limit=60&thread=${encodeURIComponent(target)}`,
            { credentials: 'include' },
          )
          const body = await response.json()
          if (!body.ok) return
          if (target !== activeThreadRef.current) return
          const items = Array.isArray(body.items) ? [...body.items].reverse() : []
          setRecords(items)
          requestAnimationFrame(scrollToBottom)
        } catch { /* keep current stream */ }
      }, [scrollToBottom])

      useEffect(() => { void loadCatalog() }, [loadCatalog])
      useEffect(() => { void loadThreads() }, [loadThreads])
      useEffect(() => {
        activeThreadRef.current = threadId
        void loadHistory(threadId)
      }, [threadId, loadHistory])

      const switchThread = useCallback((id) => {
        if (id === threadId) return
        try { localStorage.setItem(THREAD_KEY, id) } catch { /* stay in memory */ }
        stickRef.current = true
        setRecords([])
        setPending(null)
        setFailed(null)
        setBusy(false)
        setError(null)
        setThreadId(id)
      }, [threadId])

      const newThread = useCallback(() => {
        const id = `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
        try { localStorage.setItem(THREAD_KEY, id) } catch { /* stay in memory */ }
        stickRef.current = true
        setRecords([])
        setPending(null)
        setFailed(null)
        setBusy(false)
        setError(null)
        setThreadId(id)
        promptRef.current?.focus()
      }, [])

      const confirmDeleteThread = useCallback(async () => {
        if (deleteTarget === null) return
        const targetId = deleteTarget.id
        setDeleteTarget(null)
        try {
          const response = await fetch(`${API}/thread/delete`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: targetId }),
          })
          const body = await response.json()
          if (!body.ok) throw new Error(body.error?.message ?? 'delete failed')
          const remaining = threads.filter((row) => row.id !== targetId)
          if (targetId === threadId) {
            const next = remaining.length > 0 ? remaining[0].id : 'main'
            try { localStorage.setItem(THREAD_KEY, next) } catch { /* stay in memory */ }
            setRecords([])
            setPending(null)
            setFailed(null)
            setBusy(false)
            setThreadId(next)
          }
          void loadThreads()
          showToast(t('toastThreadDeleted'))
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
        }
      }, [deleteTarget, threadId, threads, loadThreads, t])

      useEffect(() => {
        if (pending === null) return undefined
        const timer = setInterval(() => setTick((value) => value + 1), 1000)
        return () => clearInterval(timer)
      }, [pending])

      // Pick up an in-flight job started before a page switch or reload.
      useEffect(() => {
        const raw = localStorage.getItem(JOB_KEY)
        if (raw === null) return
        let saved
        try { saved = JSON.parse(raw) } catch { localStorage.removeItem(JOB_KEY); return }
        if (typeof saved?.jobId !== 'string') { localStorage.removeItem(JOB_KEY); return }
        if (typeof saved.thread === 'string' && saved.thread.length > 0) {
          setThreadId(saved.thread)
          try { localStorage.setItem(THREAD_KEY, saved.thread) } catch { /* stay in memory */ }
        }
        setBusy(true)
        setPending({
          prompt: saved.prompt ?? '',
          provider: saved.provider,
          providerName: saved.providerName,
          model: saved.model,
          aspect: saved.aspect,
          resolution: saved.resolution,
          startedAt: Number(saved.startedAt) || Date.now(),
        })
        void (async () => {
          try {
            const record = await awaitJob(saved.jobId, t('errTimeout'))
            if (record !== null) {
              setRecords((current) => current.some((row) => row.id === record.id)
                ? current
                : [...current, record])
              void loadThreads()
            }
          } catch (failure) {
            setError(failure instanceof Error ? failure.message : String(failure))
            if (Array.isArray(failure?.urls) && failure.urls.length > 0) {
              setFailed({ id: failure.jobId ?? null, urls: failure.urls, thread: saved.thread ?? 'main' })
            }
          } finally {
            localStorage.removeItem(JOB_KEY)
            setBusy(false)
            setPending(null)
            requestAnimationFrame(scrollToBottom)
          }
        })()
      }, [scrollToBottom, loadThreads, t])

      const modelGroups = useMemo(() => {
        const rows = catalog?.providers ?? []
        const flat = (list) => list.flatMap((row) => row.models.map((model) => ({
          value: `${row.id}::${model.id}`,
          label: model.name,
          hint: row.name,
          hasKey: row.hasKey,
          capabilities: model.capabilities,
        })))
        return {
          image: flat(rows.filter((row) => row.imageHint)),
          other: flat(rows.filter((row) => !row.imageHint)),
        }
      }, [catalog])

      const allModels = useMemo(
        () => [...modelGroups.image, ...modelGroups.other],
        [modelGroups],
      )
      const currentModel = `${form.providerId}::${form.model}`
      const selectedModelInfo = useMemo(
        () => allModels.find((row) => row.value === currentModel),
        [allModels, currentModel],
      )
      const currentKnown = selectedModelInfo !== undefined

      const caps = useMemo(() => {
        return selectedModelInfo?.capabilities ?? {
          family: 'unknown',
          resolutions: ['1K', '1.5K', '2K', '4K'],
          fixedResolution: null,
          aspects: PRESET_RATIOS,
          allowCustomAspect: true,
          sizes: null,
          seed: true,
          negativePrompt: true,
          quality: true,
          outputFormat: true,
          edit: true,
          maxCount: 4,
          notes: [],
        }
      }, [selectedModelInfo])

      useEffect(() => {
        setForm((current) => {
          const next = { ...current }
          let changed = false
          if (!caps.aspects.includes(next.aspect)) { next.aspect = caps.aspects[0]; changed = true }
          if (caps.fixedResolution !== null && next.resolution !== caps.fixedResolution) {
            next.resolution = caps.fixedResolution; changed = true
          } else if (!caps.resolutions.includes(next.resolution)) {
            next.resolution = caps.resolutions[0]; changed = true
          }
          if ((Number(next.count) || 1) > caps.maxCount) { next.count = 1; changed = true }
          if (!caps.allowCustomAspect && next.customAspect !== '') { next.customAspect = ''; changed = true }
          if (!caps.seed && next.seed !== '') { next.seed = ''; changed = true }
          if (!caps.negativePrompt && next.negativePrompt !== '') { next.negativePrompt = ''; changed = true }
          if (!caps.quality && next.quality !== '') { next.quality = ''; changed = true }
          return changed ? next : current
        })
      }, [caps])

      const addReferences = useCallback(async (files) => {
        const images = [...files].filter((file) => file !== null && String(file.type).startsWith('image/'))
        if (images.length === 0) return
        const encoded = []
        for (const file of images.slice(0, 4)) {
          const text = await new Promise((accept, reject) => {
            const reader = new FileReader()
            reader.onload = () => { accept(String(reader.result)) }
            reader.onerror = () => { reject(new Error('reference read failed')) }
            reader.readAsDataURL(file)
          })
          encoded.push(text)
        }
        setForm((current) => ({ ...current, references: [...current.references, ...encoded].slice(0, 4) }))
      }, [])

      const onPaste = useCallback((event) => {
        const clipboard = event.clipboardData
        if (clipboard === undefined || clipboard === null) return
        const files = []
        for (const item of [...(clipboard.items ?? [])]) {
          if (item.kind === 'file' && String(item.type).startsWith('image/')) {
            const file = item.getAsFile()
            if (file !== null) files.push(file)
          }
        }
        if (files.length === 0) {
          for (const file of [...(clipboard.files ?? [])]) {
            if (String(file.type).startsWith('image/')) files.push(file)
          }
        }
        if (files.length === 0) return
        event.preventDefault()
        void addReferences(files)
      }, [addReferences])

      const onDragEnter = useCallback((event) => {
        if (event.dataTransfer === undefined || event.dataTransfer === null) return
        event.preventDefault()
        dragDepthRef.current += 1
        setDragging(true)
      }, [])

      const onDragLeave = useCallback((event) => {
        event.preventDefault()
        dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
        if (dragDepthRef.current === 0) setDragging(false)
      }, [])

      const onDragOver = useCallback((event) => {
        if (event.dataTransfer === undefined || event.dataTransfer === null) return
        event.preventDefault()
      }, [])

      const onDrop = useCallback((event) => {
        dragDepthRef.current = 0
        setDragging(false)
        const transfer = event.dataTransfer
        if (transfer === undefined || transfer === null) return
        const files = [...(transfer.files ?? [])]
        if (!files.some((file) => String(file.type).startsWith('image/'))) return
        event.preventDefault()
        void addReferences(files)
      }, [addReferences])

      const toggleChain = useCallback(() => {
        setChain((current) => {
          const next = !current
          try { localStorage.setItem(CHAIN_KEY, next ? 'on' : 'off') } catch { /* stay in memory */ }
          return next
        })
      }, [])

      const toggleCarry = useCallback(() => {
        setCarry((current) => {
          const next = !current
          try { localStorage.setItem(CARRY_KEY, next ? 'on' : 'off') } catch { /* stay in memory */ }
          return next
        })
      }, [])

      const continueFrom = useCallback(async (record, imageIndex = 0) => {
        const images = Array.isArray(record.images) ? record.images : []
        const image = images[imageIndex] ?? images[0]
        if (image === undefined) return
        const dataURL = await imageToDataURL(image.url)
        if (dataURL === undefined) {
          setError(t('errReadRef'))
          return
        }
        const preset = PRESET_RATIOS.includes(record.aspect)
        setForm((current) => ({
          ...current,
          protocol: record.protocol,
          providerId: record.provider,
          model: record.model,
          prompt: record.prompt,
          negativePrompt: record.negativePrompt ?? '',
          aspect: preset ? record.aspect : '1:1',
          customAspect: preset ? '' : String(record.aspect ?? ''),
          resolution: record.resolution,
          outputFormat: record.outputFormat ?? 'png',
          references: [dataURL],
        }))
        setCarry(false)
        try { localStorage.setItem(CARRY_KEY, 'off') } catch { /* stay in memory */ }
        showToast(t('toastLoadedRef'))
        promptRef.current?.focus()
      }, [t])

      const removeReference = useCallback((index) => {
        setForm((current) => ({
          ...current,
          references: current.references.filter((_, position) => position !== index),
        }))
      }, [])

      const submit = useCallback(async () => {
        if (busy) return
        if (form.prompt.trim().length === 0) {
          setError(t('errPromptEmpty'))
          promptRef.current?.focus()
          return
        }
        const sentPrompt = form.prompt
        const aspect = parseRatio(form.customAspect) ?? form.aspect
        let sentReferences = [...form.references]
        let carriedFrom
        if (sentReferences.length === 0 && chain) {
          const previous = [...records].reverse()
            .find((row) => Array.isArray(row.images) && row.images.length > 0)
          if (previous !== undefined) {
            const carried = await imageToDataURL(previous.images[0].url)
            if (carried !== undefined) {
              sentReferences = [carried]
              carriedFrom = previous
            }
          }
        }
        const effectivePrompt = carriedFrom !== undefined && carry
          && typeof carriedFrom.prompt === 'string' && carriedFrom.prompt.length > 0
          ? `${carriedFrom.prompt}\n\n${
            lang === 'zh' ? '在此基础上修改：' : 'Change from here: '}${sentPrompt}`
          : sentPrompt
        stickRef.current = true
        setBusy(true)
        setError(null)
        setFailed(null)
        const submittingThread = threadId
        setPending({
          prompt: effectivePrompt,
          provider: form.providerId,
          providerName: catalog?.providers.find((row) => row.id === form.providerId)?.name,
          model: form.model,
          aspect,
          resolution: form.resolution,
          startedAt: Date.now(),
        })
        setForm((current) => ({ ...current, prompt: '', references: [] }))
        requestAnimationFrame(scrollToBottom)
        try {
          const payload = {
            protocol: form.protocol,
            provider: form.providerId,
            model: form.model,
            prompt: effectivePrompt,
            negativePrompt: form.negativePrompt,
            aspect,
            resolution: form.resolution,
            seed: form.seed === '' ? undefined : Number(form.seed),
            quality: form.quality === '' ? undefined : form.quality,
            outputFormat: form.outputFormat,
            references: sentReferences,
            thread: submittingThread,
          }
          const response = await fetch(`${API}/generate`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
          const body = await response.json()
          if (!body.ok) throw new Error(body.error?.message ?? 'generation failed')
          const jobId = body.job?.id
          if (typeof jobId !== 'string') throw new Error('generation job was not accepted')
          localStorage.setItem(JOB_KEY, JSON.stringify({
            jobId,
            thread: submittingThread,
            prompt: effectivePrompt,
            provider: form.providerId,
            providerName: catalog?.providers.find((row) => row.id === form.providerId)?.name,
            model: form.model,
            aspect,
            resolution: form.resolution,
            startedAt: Date.now(),
          }))
          const record = await awaitJob(jobId, t('errTimeout'))
          localStorage.removeItem(JOB_KEY)
          if (record !== null && activeThreadRef.current === submittingThread) {
            setRecords((current) => current.some((row) => row.id === record.id)
              ? current
              : [...current, record])
          }
          void loadThreads()
          requestAnimationFrame(() => {
            scrollToBottom()
            promptRef.current?.focus()
          })
        } catch (failure) {
          if (activeThreadRef.current === submittingThread) {
            setError(failure instanceof Error ? failure.message : String(failure))
            if (Array.isArray(failure?.urls) && failure.urls.length > 0) {
              setFailed({ id: failure.jobId ?? null, urls: failure.urls, thread: submittingThread })
            }
          }
          localStorage.removeItem(JOB_KEY)
          setForm((current) => ({
            ...current,
            prompt: current.prompt.length === 0 ? sentPrompt : current.prompt,
            references: current.references.length === 0 ? sentReferences : current.references,
          }))
        } finally {
          if (activeThreadRef.current === submittingThread) {
            setBusy(false)
            setPending(null)
          }
        }
      }, [form, scrollToBottom, busy, catalog, chain, carry, lang, records, threadId, loadThreads, t])

      const retryDownload = useCallback(async (target) => {
        if (target === null || retrying) return
        setRetrying(true)
        setError(null)
        try {
          const response = await fetch(`${API}/retry-download`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: target.id,
              urls: target.urls,
              thread: target.thread ?? threadId,
            }),
          })
          const body = await response.json()
          if (!body.ok) throw new Error(body.error?.message ?? 'retry failed')
          const record = body.record
          if (record !== null && record !== undefined) {
            setRecords((current) => (current.some((row) => row.id === record.id)
              ? current
              : [...current, record]))
          }
          if (Array.isArray(body.failures) && body.failures.length > 0) {
            setError(body.failures.join(' / '))
          } else {
            setFailed(null)
          }
          void loadThreads()
          requestAnimationFrame(scrollToBottom)
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
        } finally {
          setRetrying(false)
        }
      }, [retrying, threadId, loadThreads, scrollToBottom])

      const copyFailedLinks = useCallback(async (urls) => {
        const text = (Array.isArray(urls) ? urls : []).join('\n')
        if (await copyText(text)) {
          setCopied(true)
          showToast(t('toastLinksCopied'))
          setTimeout(() => setCopied(false), 1400)
        }
      }, [t])

      const copyPromptText = useCallback(async (text) => {
        if (await copyText(text)) showToast(t('toastPromptCopied'))
      }, [t])

      const reuse = useCallback((record) => {
        const preset = PRESET_RATIOS.includes(record.aspect)
        setForm((current) => ({
          ...current,
          protocol: record.protocol,
          providerId: record.provider,
          model: record.model,
          prompt: record.prompt,
          negativePrompt: record.negativePrompt ?? '',
          aspect: preset ? record.aspect : '1:1',
          customAspect: preset ? '' : String(record.aspect ?? ''),
          resolution: record.resolution,
          count: record.count ?? 1,
          outputFormat: record.outputFormat ?? 'png',
        }))
        showToast(t('toastReused'))
        promptRef.current?.focus()
      }, [t])

      const runProbe = useCallback(async (withSizes) => {
        setProbing(true)
        setError(null)
        try {
          const sizes = withSizes ? ['1024x1024', '1536x1024', '1024x1536'] : []
          const response = await fetch(`${API}/probe`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: form.providerId, model: form.model, sizes }),
          })
          const body = await response.json()
          if (!body.ok) throw new Error(body.error?.message ?? 'probe failed')
          setRecords((current) => [...current, {
            id: `probe-${Date.now()}`,
            kind: 'probe',
            probe: body.probe,
            createdAt: new Date().toISOString(),
          }])
          requestAnimationFrame(scrollToBottom)
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : String(failure))
        } finally {
          setProbing(false)
        }
      }, [form.providerId, form.model, scrollToBottom])

      const onKeyDown = useCallback((event, allowNewline) => {
        if (event.key !== 'Enter') return
        if (event.nativeEvent?.isComposing === true) return
        if (event.nativeEvent?.keyCode === 229) return
        if (event.metaKey || event.ctrlKey) {
          event.preventDefault()
          void submit()
          return
        }
        if (allowNewline === true && event.shiftKey) return
        event.preventDefault()
        void submit()
      }, [submit])

      const pickSamplePrompt = useCallback((text) => {
        patch({ prompt: text })
        requestAnimationFrame(() => promptRef.current?.focus())
      }, [patch])

      const refreshAll = useCallback(() => {
        void loadCatalog()
        void loadHistory(threadId)
        void loadThreads()
      }, [loadCatalog, loadHistory, loadThreads, threadId])

      const protocols = catalog?.protocols ?? []
      const ratioLabels = RATIO_LABELS[lang] ?? RATIO_LABELS.zh
      const activeThread = threads.find((row) => row.id === threadId)
      const activeTitle = activeThread?.title ?? t('newThreadName')
      const imageTurnCount = records.filter((row) => row.kind !== 'probe').length

      return h('section', { className: 'dsh-img-page', 'aria-labelledby': 'dsh-img-studio-title' },
        h(ThreadRail, {
          threads,
          threadId,
          collapsed: railCollapsed,
          imageModelCount: modelGroups.image.length,
          lang,
          t,
          onSelect: switchThread,
          onCreate: newThread,
          onRequestDelete: (row) => setDeleteTarget(row),
          onRefresh: refreshAll,
        }),

        h('main', { className: 'dsh-img-pane' },
          h('header', { className: 'dsh-img-pane-head' },
            h('div', { className: 'dsh-img-pane-head-inner' },
              h('div', { className: 'dsh-img-pane-left' },
                h(Tooltip, { label: t('toggleRail'), side: 'bottom', portal: true },
                  h(Button, {
                    variant: 'ghost',
                    size: 'sm',
                    icon: h(IconPanelLeftOutlineRegular, { size: 16 }),
                    'aria-label': t('toggleRail'),
                    onClick: () => setRailCollapsed((v) => !v),
                  })),
                h('h2', { className: 'dsh-img-pane-title' }, activeTitle),
                imageTurnCount > 0
                  ? h(Tag, { tone: 'neutral' }, t('threadTurns', { n: imageTurnCount }))
                  : null),
              h('div', { className: 'dsh-img-pane-right' },
                selectedModelInfo !== undefined
                  ? h(Tag, { tone: selectedModelInfo.hasKey ? 'info' : 'warning' },
                    selectedModelInfo.hasKey
                      ? selectedModelInfo.label
                      : `${selectedModelInfo.label} · ${t('noKey')}`)
                  : null,
                h(Button, {
                  variant: 'outline',
                  size: 'sm',
                  icon: h(IconPlusOutlineRegular, { size: 14 }),
                  onClick: newThread,
                }, t('newThread'))))),

          h('div', {
            ref: streamRef,
            className: 'dsh-img-stream',
            onScroll: onStreamScroll,
          },
            h('div', { className: 'dsh-img-stream-inner' },
              records.length === 0 && pending === null
                ? h(EmptyState, { t, onPickPrompt: pickSamplePrompt })
                : null,
              records.map((record) => h(RunRow, {
                key: record.id,
                record,
                t,
                onReuse: reuse,
                onContinue: continueFrom,
                onCopyPrompt: copyPromptText,
                onOpen: (rec, images, index) => setViewer({ record: rec, images, index }),
              })),
              pending !== null ? h(UserBubble, { record: pending }) : null,
              pending !== null ? h(PendingCard, { pending, t }) : null,
              h(FailedCard, {
                failed,
                retrying,
                copied,
                t,
                onRetry: retryDownload,
                onCopy: copyFailedLinks,
              }),
              error !== null
                ? h('div', { className: 'dsh-img-error', role: 'alert' },
                  h('span', null, error),
                  h(Button, {
                    variant: 'ghost',
                    size: 'sm',
                    'aria-label': t('close'),
                    icon: h(IconCloseOutlineRegular, { size: 14 }),
                    onClick: () => setError(null),
                  }))
                : null)),

          h('div', { className: 'dsh-img-composer-wrap' },
            h('div', {
              className: 'dsh-img-composer',
              'data-focused': focused ? 'true' : undefined,
              'data-dragging': dragging ? 'true' : undefined,
              onPaste,
              onDragEnter,
              onDragLeave,
              onDragOver,
              onDrop,
            },
              dragging ? h('div', { className: 'dsh-img-drop-banner' }, t('dropHint')) : null,

              form.references.length > 0
                ? h('div', { className: 'dsh-img-refs' },
                  form.references.map((src, index) => h('div', { key: index, className: 'dsh-img-ref-item' },
                    h('img', { src, alt: '' }),
                    h('button', {
                      type: 'button',
                      className: 'dsh-img-ref-remove',
                      title: t('removeImage'),
                      'aria-label': t('removeImage'),
                      onClick: () => removeReference(index),
                    }, h(IconCloseOutlineRegular, { size: 11 })))),
                  h(Tag, { tone: 'neutral' }, `${t('reference')} ${form.references.length}/4`),
                  h(Button, {
                    variant: 'ghost',
                    size: 'sm',
                    onClick: () => patch({ references: [] }),
                  }, t('clearImage')),
                  !caps.edit ? h(Tag, { tone: 'warning' }, t('limitedEdit')) : null)
                : null,

              h('textarea', {
                ref: promptRef,
                className: 'dsh-img-prompt',
                value: form.prompt,
                placeholder: t('promptHint'),
                'aria-label': t('prompt'),
                rows: 2,
                onChange: (event) => patch({ prompt: event.target.value }),
                onKeyDown: (event) => onKeyDown(event, true),
                onFocus: () => setFocused(true),
                onBlur: () => setFocused(false),
              }),

              showNegative && caps.negativePrompt
                ? h('div', { className: 'dsh-img-neg-row' },
                  h(Tag, { tone: 'neutral' }, t('negative')),
                  h(Input, {
                    className: 'dsh-img-neg-input',
                    value: form.negativePrompt,
                    placeholder: t('negativeHint'),
                    'aria-label': t('negativeLabel'),
                    onChange: (event) => patch({ negativePrompt: event.target.value }),
                    onKeyDown: (event) => onKeyDown(event, false),
                  }))
                : null,

              showAdvanced
                ? h('div', { className: 'dsh-img-advanced' },
                  h('div', { className: 'dsh-img-adv-grid' },
                    h('label', { className: 'dsh-img-field' },
                      h('span', { className: 'dsh-img-field-label' }, t('protocol')),
                      h('select', {
                        className: 'dsh-img-select',
                        value: form.protocol,
                        onChange: (event) => patch({ protocol: event.target.value }),
                      }, protocols.map((row) => h('option', { key: row.id, value: row.id },
                        row.id === 'auto' ? t('autoProtocol') : row.label)))),
                    h('label', { className: 'dsh-img-field' },
                      h('span', { className: 'dsh-img-field-label' }, t('customRatio')),
                      h('input', {
                        className: 'dsh-img-input-sm',
                        value: caps.allowCustomAspect ? form.customAspect : t('fixedByModel'),
                        placeholder: '16:9',
                        disabled: !caps.allowCustomAspect,
                        onChange: (event) => patch({ customAspect: event.target.value }),
                      })),
                    h('label', { className: 'dsh-img-field' },
                      h('span', { className: 'dsh-img-field-label' }, t('seed')),
                      h('input', {
                        className: 'dsh-img-input-sm',
                        value: caps.seed ? form.seed : '',
                        placeholder: caps.seed ? t('seedPlaceholder') : t('unsupported'),
                        disabled: !caps.seed,
                        inputMode: 'numeric',
                        onChange: (event) => patch({ seed: event.target.value }),
                      })),
                    caps.quality
                      ? h('label', { className: 'dsh-img-field' },
                        h('span', { className: 'dsh-img-field-label' }, t('quality')),
                        h('select', {
                          className: 'dsh-img-select',
                          value: form.quality,
                          onChange: (event) => patch({ quality: event.target.value }),
                        },
                          h('option', { value: '' }, '—'),
                          ['low', 'medium', 'high'].map((value) => h('option', { key: value, value }, value))))
                      : null,
                    caps.outputFormat
                      ? h('label', { className: 'dsh-img-field' },
                        h('span', { className: 'dsh-img-field-label' }, t('format')),
                        h('select', {
                          className: 'dsh-img-select',
                          value: form.outputFormat,
                          onChange: (event) => patch({ outputFormat: event.target.value }),
                        }, ['png', 'jpeg', 'webp'].map((value) => h('option', { key: value, value }, value))))
                      : null),
                  h('div', { className: 'dsh-img-adv-foot' },
                    h('div', { className: 'dsh-img-caps' },
                      caps.notes.length > 0 ? h(Tag, { tone: 'neutral' }, t('modelCaps')) : null,
                      caps.notes.length > 0 ? h('span', null, caps.notes.join(' · ')) : null),
                    h('div', { className: 'dsh-img-probe-actions' },
                      h(Button, {
                        variant: 'outline',
                        size: 'sm',
                        disabled: probing,
                        onClick: () => { void runProbe(false) },
                      }, t('probeMeta')),
                      h(Button, {
                        variant: 'outline',
                        size: 'sm',
                        disabled: probing,
                        onClick: () => { void runProbe(true) },
                      }, probing ? t('probing') : t('probeSizes')))))
                : null,

              h('div', { className: 'dsh-img-toolbar' },
                h('div', { className: 'dsh-img-toolbar-left' },
                  h(Tooltip, { label: t('addImage'), side: 'top', portal: true },
                    h(Button, {
                      variant: 'ghost',
                      size: 'sm',
                      'aria-label': t('addImage'),
                      icon: h(IconPaperclipOutlineRegular, { size: 15 }),
                      onClick: () => fileInput.current?.click(),
                    })),
                  h('input', {
                    ref: fileInput,
                    type: 'file',
                    accept: 'image/*',
                    multiple: true,
                    className: 'dsh-img-file-input',
                    onChange: (event) => {
                      void addReferences([...(event.target.files ?? [])])
                      event.target.value = ''
                    },
                  }),

                  h('select', {
                    className: 'dsh-img-select dsh-img-model-select',
                    value: currentKnown ? currentModel : '',
                    title: t('model'),
                    'aria-label': t('model'),
                    onChange: (event) => {
                      const [providerId, model] = event.target.value.split('::')
                      patch({ providerId: providerId ?? '', model: model ?? '' })
                    },
                  },
                    currentKnown ? null : h('option', { value: '' }, t('noModel')),
                    modelGroups.image.length > 0
                      ? h('optgroup', { label: t('imageModels') },
                        modelGroups.image.map((row) => h('option', { key: row.value, value: row.value },
                          `${row.label} · ${row.hint}${row.hasKey ? '' : ` (${t('noKey')})`}`)))
                      : null,
                    modelGroups.other.length > 0
                      ? h('optgroup', { label: t('otherModels') },
                        modelGroups.other.map((row) => h('option', { key: row.value, value: row.value },
                          `${row.label} · ${row.hint}`)))
                      : null),

                  h('select', {
                    className: 'dsh-img-select dsh-img-ratio-select',
                    value: parseRatio(form.customAspect) ?? form.aspect,
                    title: t('ratio'),
                    'aria-label': t('ratio'),
                    onChange: (event) => patch({ aspect: event.target.value, customAspect: '' }),
                  },
                    caps.allowCustomAspect
                      && parseRatio(form.customAspect) !== undefined
                      && !caps.aspects.includes(parseRatio(form.customAspect))
                      ? h('option', { value: parseRatio(form.customAspect) },
                        `${parseRatio(form.customAspect)} · ${t('customRatio')}`)
                      : null,
                    caps.aspects.map((value) => h('option', { key: value, value },
                      ratioLabels[value] === undefined ? value : `${value}  ${ratioLabels[value]}`))),

                  h('select', {
                    className: 'dsh-img-select',
                    value: form.resolution,
                    title: t('resolution'),
                    'aria-label': t('resolution'),
                    disabled: caps.resolutions.length === 1,
                    onChange: (event) => patch({ resolution: event.target.value }),
                  }, caps.resolutions.map((value) => h('option', { key: value, value }, value))),

                  h('span', { className: 'dsh-img-toolbar-sep', 'aria-hidden': true }),

                  h(Pill, {
                    active: chain,
                    title: t('chainHint'),
                    onClick: toggleChain,
                  }, chain ? t('chain') : t('chainOff')),

                  chain
                    ? h(Pill, {
                      active: carry,
                      title: t('carryHint'),
                      onClick: toggleCarry,
                    }, carry ? t('carry') : t('carryOff'))
                    : null,

                  caps.negativePrompt
                    ? h(Pill, {
                      active: showNegative || form.negativePrompt.length > 0,
                      onClick: () => setShowNegative((v) => !v),
                    }, t('negative'))
                    : null,

                  h(Tooltip, { label: showAdvanced ? t('collapse') : t('advanced'), side: 'top', portal: true },
                    h(Button, {
                      variant: showAdvanced ? 'outline' : 'ghost',
                      size: 'sm',
                      icon: h(IconSlidersTwoOutlineRegular, { size: 14 }),
                      'aria-label': showAdvanced ? t('collapse') : t('advanced'),
                      onClick: () => setShowAdvanced((v) => !v),
                    }))),

                h(Button, {
                  variant: 'primary',
                  size: 'sm',
                  disabled: busy || !currentKnown,
                  icon: busy
                    ? h(StateDot, { state: 'ongoing', size: 13 })
                    : h(IconSparkleRegular, { size: 14 }),
                  onClick: () => { void submit() },
                }, busy ? t('generating') : t('generate')))))),

        h(Modal, {
          open: deleteTarget !== null,
          onClose: () => setDeleteTarget(null),
          title: t('deleteModalTitle'),
          closeLabel: t('cancel'),
          className: 'dsh-img-modal',
          footer: h(React.Fragment, null,
            h(Button, { variant: 'outline', onClick: () => setDeleteTarget(null) }, t('cancel')),
            h(Button, {
              variant: 'primary',
              icon: h(IconTrashOutlineRegular, { size: 14 }),
              onClick: () => { void confirmDeleteThread() },
            }, t('deleteConfirm'))),
        },
          h('p', { className: 'dsh-img-modal-body' },
            deleteTarget === null ? '' : t('deleteModalBody', { title: deleteTarget.title }))),

        viewer === null
          ? null
          : h(Lightbox, {
            images: viewer.images,
            index: viewer.index,
            record: viewer.record,
            t,
            onClose: () => setViewer(null),
            onJump: (pos) => setViewer((current) => current === null ? null : { ...current, index: pos }),
            onEditImage: (rec, idx) => { void continueFrom(rec, idx) },
            onStep: (delta) => setViewer((current) => {
              if (current === null) return current
              const count = current.images.length
              if (count === 0) return current
              return { ...current, index: (current.index + delta + count) % count }
            }),
          }))
    }

    /** Sidebar icon: a framed landscape picture matching sibling outline icons. */
    function PanelIcon(props) {
      const size = props?.size ?? 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.15,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('rect', { x: 2, y: 2.5, width: 12, height: 11, rx: 2 }),
        h('circle', { cx: 5.5, cy: 6, r: 1.1 }),
        h('path', { d: 'M2.6 11.5l3-2.8 2.2 2 1.8-1.6 3.8 3.2' }))
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        if (typeof document !== 'undefined') {
          ctx.effect(() => {
            const existing = document.querySelector('style[data-image-studio-css="1"]')
            if (existing !== null) existing.remove()
            const tag = document.createElement('style')
            tag.dataset.imageStudioCss = '1'
            tag.textContent = STUDIO_CSS
            document.head.appendChild(tag)
            return () => { tag.remove() }
          }, 'image-studio: stylesheet')
        }

        try {
          if (ctx.locale !== undefined) {
            ctx.effect(() => ctx.locale.register(NS, { zh: DICT.zh, en: DICT.en }), 'image-studio: dictionaries')
            const snap = typeof ctx.locale.getLocale === 'function' ? ctx.locale.getLocale() : null
            if (typeof snap?.active === 'string') setActiveLang(snap.active)
            if (typeof ctx.on === 'function') {
              ctx.on('locale/change', (next) => {
                if (typeof next?.active === 'string') setActiveLang(next.active)
              })
            }
          }
        } catch { /* fallback to browser language */ }

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
        }, ImageStudioPage))

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: `${PANEL_ID}.toast`,
        }, ImageStudioToast))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: ENTRY_ORDER,
          label: () => (DICT[activeLang] ?? DICT.zh).panel,
        }, PanelIcon))
      },
    }
  },
})
