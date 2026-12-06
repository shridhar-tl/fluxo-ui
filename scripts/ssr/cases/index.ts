import type { SsrSuite } from '../ssr-harness';
import { accordionSsr } from './accordion.ssr';
import { actionSheetSsr } from './action-sheet.ssr';
import { activityGaugeSsr } from './activity-gauge.ssr';
import { alertSsr } from './alert.ssr';
import { animateOnViewSsr } from './animate-on-view.ssr';
import { appShellToggleSsr } from './app-shell-toggle.ssr';
import { appShellSsr } from './app-shell.ssr';
import { autocompleteMultiSsr } from './autocomplete-multi.ssr';
import { autocompleteSsr } from './autocomplete.ssr';
import { avatarGroupSsr } from './avatar-group.ssr';
import { avatarSsr } from './avatar.ssr';
import { badgeSsr } from './badge.ssr';
import { barChartSsr } from './bar-chart.ssr';
import { barcodeSsr } from './barcode.ssr';
import { breadcrumbSsr } from './breadcrumb.ssr';
import { buttonSsr } from './button.ssr';
import { calendarHeatmapSsr } from './calendar-heatmap.ssr';
import { calendarSsr } from './calendar.ssr';
import { canvasDrawSsr } from './canvas-draw.ssr';
import { cardSsr } from './card.ssr';
import { carouselSsr } from './carousel.ssr';
import { chatConversationsSsr } from './chat-conversations.ssr';
import { chatLauncherSsr } from './chat-launcher.ssr';
import { chatWindowSsr } from './chat-window.ssr';
import { checkboxSsr } from './checkbox.ssr';
import { chipGroupSsr } from './chip-group.ssr';
import { chipSsr } from './chip.ssr';
import { chipsSsr } from './chips.ssr';
import { collapsiblePanelGroupSsr } from './collapsible-panel-group.ssr';
import { collapsiblePanelSsr } from './collapsible-panel.ssr';
import { collapsibleTabsSsr } from './collapsible-tabs.ssr';
import { colorPickerSsr } from './color-picker.ssr';
import { columnResizerSsr } from './column-resizer.ssr';
import { commandPaletteSsr } from './command-palette.ssr';
import { confirmPopoverManagerSsr } from './confirm-popover-manager.ssr';
import { contextMenuManagerSsr } from './context-menu-manager.ssr';
import { countdownTimerSsr } from './countdown-timer.ssr';
import { dashboardLayoutSsr } from './dashboard-layout.ssr';
import { datePickerSsr } from './date-picker.ssr';
import { dateRangePickerSsr } from './date-range-picker.ssr';
import { deferredViewSsr } from './deferred-view.ssr';
import { diffViewerSsr } from './diff-viewer.ssr';
import { dockSsr } from './dock.ssr';
import { dockedLayoutSsr } from './docked-layout.ssr';
import { donutChartSsr } from './donut-chart.ssr';
import { dragDropProviderSsr } from './drag-drop-provider.ssr';
import { drawerSsr } from './drawer.ssr';
import { dropdownSsr } from './dropdown.ssr';
import { emptyStateSsr } from './empty-state.ssr';
import { fabSsr } from './fab.ssr';
import { fieldLabelSsr } from './field-label.ssr';
import { fileBrowserSsr } from './file-browser.ssr';
import { fileKindIconSsr } from './file-kind-icon.ssr';
import { fileUploadSsr } from './file-upload.ssr';
import { floatingLabelInputSsr } from './floating-label-input.ssr';
import { flowDesignerSsr } from './flow-designer.ssr';
import { ganttChartSsr } from './gantt-chart.ssr';
import { heatmapSsr } from './heatmap.ssr';
import { htmlEditorSsr } from './html-editor.ssr';
import { htmlPreviewSsr } from './html-preview.ssr';
import { imageEditorSsr } from './image-editor.ssr';
import { infiniteScrollSsr } from './infinite-scroll.ssr';
import { inputGroupSsr } from './input-group.ssr';
import { inputSwitchSsr } from './input-switch.ssr';
import { jsonEditorSsr } from './json-editor.ssr';
import { kanbanBoardSsr } from './kanban-board.ssr';
import { knobSsr } from './knob.ssr';
import { lightboxSsr } from './lightbox.ssr';
import { lineChartSsr } from './line-chart.ssr';
import { listBoxSsr } from './list-box.ssr';
import { markdownEditorSsr } from './markdown-editor.ssr';
import { markdownPreviewSsr } from './markdown-preview.ssr';
import { maskedInputSsr } from './masked-input.ssr';
import { mediaTimelineSsr } from './media-timeline.ssr';
import { menuNavSsr } from './menu-nav.ssr';
import { mobileTabBarSsr } from './mobile-tab-bar.ssr';
import { modalSsr } from './modal.ssr';
import { moveableSsr } from './moveable.ssr';
import { multiStateCheckboxSsr } from './multi-state-checkbox.ssr';
import { multiselectSsr } from './multiselect.ssr';
import { navBarSsr } from './nav-bar.ssr';
import { notificationCenterSsr } from './notification-center.ssr';
import { numericInputSsr } from './numeric-input.ssr';
import { overlayPanelSsr } from './overlay-panel.ssr';
import { pageBannerSsr } from './page-banner.ssr';
import { paginationSsr } from './pagination.ssr';
import { passwordRequirementsSsr } from './password-requirements.ssr';
import { passwordStrengthMeterSsr } from './password-strength-meter.ssr';
import { passwordSsr } from './password.ssr';
import { pickerSsr } from './picker.ssr';
import { pinInputSsr } from './pin-input.ssr';
import { pivotTableSsr } from './pivot-table.ssr';
import { polarAreaChartSsr } from './polar-area-chart.ssr';
import { popoverSsr } from './popover.ssr';
import { progressBarSsr } from './progress-bar.ssr';
import { pullToRefreshSsr } from './pull-to-refresh.ssr';
import { qRCodeSsr } from './qr-code.ssr';
import { qrScannerSsr } from './qr-scanner.ssr';
import { radarChartSsr } from './radar-chart.ssr';
import { radioButtonGroupSsr } from './radio-button-group.ssr';
import { radioButtonSsr } from './radio-button.ssr';
import { ratingSsr } from './rating.ssr';
import { reportBuilderSsr } from './report-builder.ssr';
import { reportChartSsr } from './report-chart.ssr';
import { reportViewerSsr } from './report-viewer.ssr';
import { resizableSsr } from './resizable.ssr';
import { resourceTimelineSsr } from './resource-timeline.ssr';
import { safeAreaViewSsr } from './safe-area-view.ssr';
import { scatterChartSsr } from './scatter-chart.ssr';
import { scrollToTopSsr } from './scroll-to-top.ssr';
import { selectButtonSsr } from './select-button.ssr';
import { shimmerDivSsr } from './shimmer-div.ssr';
import { shimmerTableSsr } from './shimmer-table.ssr';
import { signaturePadSsr } from './signature-pad.ssr';
import { skeletonCardSsr } from './skeleton-card.ssr';
import { skeletonTextSsr } from './skeleton-text.ssr';
import { sliderSsr } from './slider.ssr';
import { snackbarManagerSsr } from './snackbar-manager.ssr';
import { sortableSsr } from './sortable.ssr';
import { sparklineSsr } from './sparkline.ssr';
import { speedDialSsr } from './speed-dial.ssr';
import { splitButtonSsr } from './split-button.ssr';
import { splitterSsr } from './splitter.ssr';
import { stepDotsSsr } from './step-dots.ssr';
import { stepTourSsr } from './step-tour.ssr';
import { stepperSsr } from './stepper.ssr';
import { stickyScrollSsr } from './sticky-scroll.ssr';
import { swipeableListItemSsr } from './swipeable-list-item.ssr';
import { tabViewSsr } from './tab-view.ssr';
import { tableSsr } from './table.ssr';
import { tagGroupSsr } from './tag-group.ssr';
import { tagSsr } from './tag.ssr';
import { textAreaSsr } from './text-area.ssr';
import { textInputSsr } from './text-input.ssr';
import { timePickerSsr } from './time-picker.ssr';
import { timelineSsr } from './timeline.ssr';
import { toggleButtonSsr } from './toggle-button.ssr';
import { toolbarToggleGroupSsr } from './toolbar-toggle-group.ssr';
import { toolbarSsr } from './toolbar.ssr';
import { tooltipManagerSsr } from './tooltip-manager.ssr';
import { tooltipSsr } from './tooltip.ssr';
import { touchRippleSsr } from './touch-ripple.ssr';
import { treeTableSsr } from './tree-table.ssr';
import { treeViewSsr } from './tree-view.ssr';
import { treemapSsr } from './treemap.ssr';
import { virtualListSsr } from './virtual-list.ssr';
import { waffleChartSsr } from './waffle-chart.ssr';
import { weekDaySelectorSsr } from './week-day-selector.ssr';

export const ssrSuites: SsrSuite[] = [
    accordionSsr,
    actionSheetSsr,
    activityGaugeSsr,
    alertSsr,
    animateOnViewSsr,
    appShellSsr,
    appShellToggleSsr,
    autocompleteMultiSsr,
    autocompleteSsr,
    avatarGroupSsr,
    avatarSsr,
    badgeSsr,
    barChartSsr,
    barcodeSsr,
    breadcrumbSsr,
    buttonSsr,
    calendarHeatmapSsr,
    calendarSsr,
    canvasDrawSsr,
    cardSsr,
    carouselSsr,
    chatConversationsSsr,
    chatLauncherSsr,
    chatWindowSsr,
    checkboxSsr,
    chipGroupSsr,
    chipSsr,
    chipsSsr,
    collapsiblePanelGroupSsr,
    collapsiblePanelSsr,
    collapsibleTabsSsr,
    colorPickerSsr,
    columnResizerSsr,
    commandPaletteSsr,
    confirmPopoverManagerSsr,
    contextMenuManagerSsr,
    countdownTimerSsr,
    dashboardLayoutSsr,
    datePickerSsr,
    dateRangePickerSsr,
    deferredViewSsr,
    diffViewerSsr,
    dockedLayoutSsr,
    dockSsr,
    donutChartSsr,
    radarChartSsr,
    polarAreaChartSsr,
    scatterChartSsr,
    dragDropProviderSsr,
    drawerSsr,
    dropdownSsr,
    emptyStateSsr,
    fabSsr,
    fieldLabelSsr,
    fileBrowserSsr,
    fileKindIconSsr,
    fileUploadSsr,
    floatingLabelInputSsr,
    flowDesignerSsr,
    ganttChartSsr,
    heatmapSsr,
    htmlEditorSsr,
    htmlPreviewSsr,
    imageEditorSsr,
    infiniteScrollSsr,
    inputGroupSsr,
    inputSwitchSsr,
    jsonEditorSsr,
    kanbanBoardSsr,
    knobSsr,
    lightboxSsr,
    lineChartSsr,
    listBoxSsr,
    markdownEditorSsr,
    markdownPreviewSsr,
    maskedInputSsr,
    mediaTimelineSsr,
    menuNavSsr,
    mobileTabBarSsr,
    modalSsr,
    moveableSsr,
    multiselectSsr,
    multiStateCheckboxSsr,
    navBarSsr,
    notificationCenterSsr,
    numericInputSsr,
    overlayPanelSsr,
    pageBannerSsr,
    paginationSsr,
    passwordRequirementsSsr,
    passwordSsr,
    passwordStrengthMeterSsr,
    pickerSsr,
    pinInputSsr,
    pivotTableSsr,
    popoverSsr,
    progressBarSsr,
    pullToRefreshSsr,
    qRCodeSsr,
    qrScannerSsr,
    radioButtonGroupSsr,
    radioButtonSsr,
    ratingSsr,
    reportBuilderSsr,
    reportChartSsr,
    reportViewerSsr,
    resizableSsr,
    resourceTimelineSsr,
    safeAreaViewSsr,
    scrollToTopSsr,
    selectButtonSsr,
    shimmerDivSsr,
    shimmerTableSsr,
    signaturePadSsr,
    skeletonCardSsr,
    skeletonTextSsr,
    sliderSsr,
    snackbarManagerSsr,
    sortableSsr,
    sparklineSsr,
    speedDialSsr,
    splitButtonSsr,
    splitterSsr,
    stepDotsSsr,
    stepperSsr,
    stepTourSsr,
    stickyScrollSsr,
    swipeableListItemSsr,
    tableSsr,
    tabViewSsr,
    tagGroupSsr,
    tagSsr,
    textAreaSsr,
    textInputSsr,
    timelineSsr,
    timePickerSsr,
    toggleButtonSsr,
    toolbarSsr,
    toolbarToggleGroupSsr,
    tooltipManagerSsr,
    tooltipSsr,
    touchRippleSsr,
    treemapSsr,
    treeTableSsr,
    treeViewSsr,
    virtualListSsr,
    waffleChartSsr,
    weekDaySelectorSsr,
];
