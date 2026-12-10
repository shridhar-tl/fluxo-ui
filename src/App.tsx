import React, { Suspense, useEffect } from 'react';

import { Route, BrowserRouter as Router, Routes, useLocation } from 'react-router-dom';

import LayoutWrapper from './story/Layout';
import { StoryThemeProvider } from './story/StoryThemeContext';

const ScrollToTop: React.FC = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
};

const HighlightsPage = React.lazy(() => import('./story/pages/HighlightsPage'));
const HomePage = React.lazy(() => import('./story/pages/HomePage'));
const InstallationPage = React.lazy(() => import('./story/pages/InstallationPage'));
const MCPIntegrationPage = React.lazy(() => import('./story/pages/MCPIntegrationPage'));
const CliUsagePage = React.lazy(() => import('./story/pages/cli-usage/CliUsagePage'));
const BundleReportPage = React.lazy(() => import('./story/pages/bundle-report/BundleReportPage'));

const AutocompleteMultiPage = React.lazy(() => import('./story/pages/autocomplete-multi/AutocompleteMultiPage'));
const AutocompletePage = React.lazy(() => import('./story/pages/autocomplete/AutocompletePage'));
const ButtonPage = React.lazy(() => import('./story/pages/button/ButtonPage'));
const CheckboxPage = React.lazy(() => import('./story/pages/checkbox/CheckboxPage'));
const ChipsPage = React.lazy(() => import('./story/pages/chips/ChipsPage'));
const DateRangePickerPage = React.lazy(() => import('./story/pages/date-range-picker/DateRangePickerPage'));
const DropdownPage = React.lazy(() => import('./story/pages/dropdown/DropdownPage'));
const InputGroupPage = React.lazy(() => import('./story/pages/input-group/InputGroupPage'));
const InputSwitchPage = React.lazy(() => import('./story/pages/input-switch/InputSwitchPage'));
const MultiselectPage = React.lazy(() => import('./story/pages/multiselect/MultiselectPage'));
const NumericInputPage = React.lazy(() => import('./story/pages/numeric-input/NumericInputPage'));
const PasswordPage = React.lazy(() => import('./story/pages/password/PasswordPage'));
const RadioButtonPage = React.lazy(() => import('./story/pages/radio-button/RadioButtonPage'));
const SelectButtonPage = React.lazy(() => import('./story/pages/select-button/SelectButtonPage'));
const TextAreaPage = React.lazy(() => import('./story/pages/textarea/TextAreaPage'));
const TextInputPage = React.lazy(() => import('./story/pages/text-input/TextInputPage'));
const TabViewPage = React.lazy(() => import('./story/pages/tab-view/TabViewPage'));
const ToggleButtonPage = React.lazy(() => import('./story/pages/toggle-button/ToggleButtonPage'));

const IconsPage = React.lazy(() => import('./story/pages/IconsPage'));
const FieldLabelPage = React.lazy(() => import('./story/pages/field-label/FieldLabelPage'));

const ConfirmPopoverPage = React.lazy(() => import('./story/pages/confirm-popover/ConfirmPopoverPage'));
const OverlayPanelPage = React.lazy(() => import('./story/pages/overlay-panel/OverlayPanelPage'));
const ModalPage = React.lazy(() => import('./story/pages/modal/ModalPage'));
const TooltipPage = React.lazy(() => import('./story/pages/tooltip/TooltipPage'));
const DragDropPage = React.lazy(() => import('./story/pages/drag-drop/DragDropPage'));
const SortablePage = React.lazy(() => import('./story/pages/sortable/SortablePage'));
const SplitterPage = React.lazy(() => import('./story/pages/splitter/SplitterPage'));
const TablePage = React.lazy(() => import('./story/pages/table/TablePage'));
const GanttChartPage = React.lazy(() => import('./story/pages/gantt-chart/GanttChartPage'));
const KanbanBoardPage = React.lazy(() => import('./story/pages/kanban-board/KanbanBoardPage'));
const FlowDesignerPage = React.lazy(() => import('./story/pages/flow-designer/FlowDesignerPage'));
const ResourceTimelinePage = React.lazy(() => import('./story/pages/resource-timeline/ResourceTimelinePage'));
const PdfToolkitPage = React.lazy(() => import('./story/pages/pdf-toolkit/PdfToolkitPage'));
const CanvasDrawPage = React.lazy(() => import('./story/pages/canvas-draw/CanvasDrawPage'));
const ProgressBarPage = React.lazy(() => import('./story/pages/progress-bar/ProgressBarPage'));
const StepperPage = React.lazy(() => import('./story/pages/stepper/StepperPage'));
const FabSpeedDialPage = React.lazy(() => import('./story/pages/fab-speed-dial/FabSpeedDialPage'));
const JsonEditorPage = React.lazy(() => import('./story/pages/json-editor/JsonEditorPage'));
const MarkdownPage = React.lazy(() => import('./story/pages/markdown/MarkdownPage'));
const HtmlEditorPage = React.lazy(() => import('./story/pages/html-editor/HtmlEditorPage'));
const StoreBasicPage = React.lazy(() => import('./story/pages/store-basic/StoreBasicPage'));
const StoreMiddlewarePage = React.lazy(() => import('./story/pages/store-middleware/StoreMiddlewarePage'));
const StoreModelPage = React.lazy(() => import('./story/pages/store-model/StoreModelPage'));
const StoreSlicePage = React.lazy(() => import('./story/pages/store-slice/StoreSlicePage'));

const PopoverPage = React.lazy(() => import('./story/pages/popover/PopoverPage'));
const ContextMenuPage = React.lazy(() => import('./story/pages/context-menu/ContextMenuPage'));
const SnackbarPage = React.lazy(() => import('./story/pages/snackbar/SnackbarPage'));
const ShimmerPage = React.lazy(() => import('./story/pages/shimmer/ShimmerPage'));
const TourPage = React.lazy(() => import('./story/pages/tour/TourPage'));
const ListBoxPage = React.lazy(() => import('./story/pages/list-box/ListBoxPage'));
const MaskedInputPage = React.lazy(() => import('./story/pages/masked-input/MaskedInputPage'));
const CalendarPage = React.lazy(() => import('./story/pages/calendar/CalendarPage'));
const CalendarPlaygroundPage = React.lazy(() => import('./story/pages/calendar-playground/CalendarPlaygroundPage'));
const DeferredViewPage = React.lazy(() => import('./story/pages/deferred-view/DeferredViewPage'));
const MultiStateCheckboxPage = React.lazy(() => import('./story/pages/multi-state-checkbox/MultiStateCheckboxPage'));
const DemoShowcasePage = React.lazy(() => import('./story/pages/demo-showcase/DemoShowcasePage'));

const TreeViewPage = React.lazy(() => import('./story/pages/tree-view/TreeViewPage'));
const TreeTablePage = React.lazy(() => import('./story/pages/tree-table/TreeTablePage'));
const ColumnResizerPage = React.lazy(() => import('./story/pages/column-resizer/ColumnResizerPage'));
const TimelinePage = React.lazy(() => import('./story/pages/timeline/TimelinePage'));
const FileUploadPage = React.lazy(() => import('./story/pages/file-upload/FileUploadPage'));
const CarouselPage = React.lazy(() => import('./story/pages/carousel/CarouselPage'));
const DrawerPage = React.lazy(() => import('./story/pages/drawer/DrawerPage'));
const BreadcrumbPage = React.lazy(() => import('./story/pages/breadcrumb/BreadcrumbPage'));
const PaginationPage = React.lazy(() => import('./story/pages/pagination/PaginationPage'));
const InfiniteScrollPage = React.lazy(() => import('./story/pages/infinite-scroll/InfiniteScrollPage'));
const FileBrowserPage = React.lazy(() => import('./story/pages/file-browser/FileBrowserPage'));
const NotificationCenterPage = React.lazy(() => import('./story/pages/notification-center/NotificationCenterPage'));
const ImageEditorPage = React.lazy(() => import('./story/pages/image-editor/ImageEditorPage'));
const SliderPage = React.lazy(() => import('./story/pages/slider/SliderPage'));
const RatingPage = React.lazy(() => import('./story/pages/rating/RatingPage'));
const ColorPickerPage = React.lazy(() => import('./story/pages/color-picker/ColorPickerPage'));
const TimePickerPage = React.lazy(() => import('./story/pages/time-picker/TimePickerPage'));
const PivotTablePage = React.lazy(() => import('./story/pages/pivot-table/PivotTablePage'));
const PageBannerPage = React.lazy(() => import('./story/pages/page-banner/PageBannerPage'));
const MenuNavPage = React.lazy(() => import('./story/pages/menu-nav/MenuNavPage'));
const AnimateOnViewPage = React.lazy(() => import('./story/pages/animate-on-view/AnimateOnViewPage'));
const HooksUtilsPage = React.lazy(() => import('./story/pages/hooks-utils/HooksUtilsPage'));
const PivotTablePlaygroundPage = React.lazy(() => import('./story/pages/pivot-table-playground/PivotTablePlaygroundPage'));
const LightboxPage = React.lazy(() => import('./story/pages/lightbox/LightboxPage'));
const CollapsiblePanelPage = React.lazy(() => import('./story/pages/collapsible-panel/CollapsiblePanelPage'));
const ServicesPage = React.lazy(() => import('./story/pages/services/ServicesPage'));
const WeekDaySelectorPage = React.lazy(() => import('./story/pages/week-day-selector/WeekDaySelectorPage'));
const CardPage = React.lazy(() => import('./story/pages/card/CardPage'));
const AccordionPage = React.lazy(() => import('./story/pages/accordion/AccordionPage'));
const SignaturePadPage = React.lazy(() => import('./story/pages/signature-pad/SignaturePadPage'));
const TagPage = React.lazy(() => import('./story/pages/tag/TagPage'));
const BadgePage = React.lazy(() => import('./story/pages/badge/BadgePage'));
const ChipPage = React.lazy(() => import('./story/pages/chip/ChipPage'));
const AlertPage = React.lazy(() => import('./story/pages/alert/AlertPage'));
const TreemapPage = React.lazy(() => import('./story/pages/treemap/TreemapPage'));
const BarChartPage = React.lazy(() => import('./story/pages/bar-chart/BarChartPage'));
const LineChartPage = React.lazy(() => import('./story/pages/line-chart/LineChartPage'));
const DonutChartPage = React.lazy(() => import('./story/pages/donut-chart/DonutChartPage'));
const RadarChartPage = React.lazy(() => import('./story/pages/radar-chart/RadarChartPage'));
const PolarAreaChartPage = React.lazy(() => import('./story/pages/polar-area-chart/PolarAreaChartPage'));
const ScatterChartPage = React.lazy(() => import('./story/pages/scatter-chart/ScatterChartPage'));
const SparklinePage = React.lazy(() => import('./story/pages/sparkline/SparklinePage'));
const WaffleChartPage = React.lazy(() => import('./story/pages/waffle-chart/WaffleChartPage'));
const HeatmapPage = React.lazy(() => import('./story/pages/heatmap/HeatmapPage'));
const DatePickerPage = React.lazy(() => import('./story/pages/date-picker/DatePickerPage'));
const AppShellPage = React.lazy(() => import('./story/pages/app-shell/AppShellPage'));
const DiffViewerPage = React.lazy(() => import('./story/pages/diff-viewer/DiffViewerPage'));
const DockedLayoutPage = React.lazy(() => import('./story/pages/docked-layout/DockedLayoutPage'));
const ReportBuilderPlaygroundPage = React.lazy(() => import('./story/pages/report-builder/ReportBuilderPlaygroundPage'));
const ReportBuilderPage = React.lazy(() => import('./story/pages/report-builder/ReportBuilderPage'));
const ReportBuilderExamplesPage = React.lazy(() => import('./story/pages/report-builder/ReportBuilderExamplesPage'));
const ReportViewerPage = React.lazy(() => import('./story/pages/report-builder/ReportViewerPage'));
const ReportBuilderOverviewPage = React.lazy(() => import('./story/pages/report-builder-examples/overview/ReportBuilderOverviewPage'));
const ReportBuilderTablesPage = React.lazy(() => import('./story/pages/report-builder-examples/tables/ReportBuilderTablesPage'));
const ReportBuilderChartsPage = React.lazy(() => import('./story/pages/report-builder-examples/charts/ReportBuilderChartsPage'));
const ReportBuilderMixedChartsPage = React.lazy(() => import('./story/pages/report-builder-examples/mixed-charts/ReportBuilderMixedChartsPage'));
const ReportBuilderSubReportsPage = React.lazy(() => import('./story/pages/report-builder-examples/sub-reports/ReportBuilderSubReportsPage'));
const ReportBuilderParametersPage = React.lazy(() => import('./story/pages/report-builder-examples/parameters/ReportBuilderParametersPage'));
const ReportBuilderVariablesPage = React.lazy(() => import('./story/pages/report-builder-examples/variables/ReportBuilderVariablesPage'));
const ReportBuilderExpressionsPage = React.lazy(() => import('./story/pages/report-builder-examples/expressions/ReportBuilderExpressionsPage'));
const ReportBuilderRepeaterPage = React.lazy(() => import('./story/pages/report-builder-examples/repeater/ReportBuilderRepeaterPage'));
const CountdownTimerPage = React.lazy(() => import('./story/pages/countdown-timer/CountdownTimerPage'));
const KnobPage = React.lazy(() => import('./story/pages/knob/KnobPage'));
const ActivityGaugePage = React.lazy(() => import('./story/pages/activity-gauge/ActivityGaugePage'));
const SplitButtonPage = React.lazy(() => import('./story/pages/split-button/SplitButtonPage'));
const ToolbarPage = React.lazy(() => import('./story/pages/toolbar/ToolbarPage'));
const DockPage = React.lazy(() => import('./story/pages/dock/DockPage'));
const QRCodePage = React.lazy(() => import('./story/pages/qr-code/QRCodePage'));
const QrScannerPage = React.lazy(() => import('./story/pages/qr-scanner/QrScannerPage'));
const BarcodePage = React.lazy(() => import('./story/pages/barcode/BarcodePage'));
const CommandPalettePage = React.lazy(() => import('./story/pages/command-palette/CommandPalettePage'));
const AvatarPage = React.lazy(() => import('./story/pages/avatar/AvatarPage'));
const EmptyStatePage = React.lazy(() => import('./story/pages/empty-state/EmptyStatePage'));
const PasswordStrengthPage = React.lazy(() => import('./story/pages/password-strength/PasswordStrengthPage'));
const PasswordRequirementsPage = React.lazy(() => import('./story/pages/password-requirements/PasswordRequirementsPage'));
const ScrollToTopPage = React.lazy(() => import('./story/pages/scroll-to-top/ScrollToTopPage'));
const StickyScrollPage = React.lazy(() => import('./story/pages/sticky-scroll/StickyScrollPage'));
const ChatWindowPage = React.lazy(() => import('./story/pages/chat/ChatWindowPage'));
const ChatThemesPage = React.lazy(() => import('./story/pages/chat/ChatThemesPage'));
const ChatLauncherPage = React.lazy(() => import('./story/pages/chat/ChatLauncherPage'));
const ChatConversationsPage = React.lazy(() => import('./story/pages/chat/ChatConversationsPage'));
const MultiChatPage = React.lazy(() => import('./story/pages/chat/MultiChatPage'));
const ChatTemplatesPage = React.lazy(() => import('./story/pages/chat/ChatTemplatesPage'));
const ActionSheetPage = React.lazy(() => import('./story/pages/action-sheet/ActionSheetPage'));
const FloatingLabelInputPage = React.lazy(() => import('./story/pages/floating-label-input/FloatingLabelInputPage'));
const MobileTabBarPage = React.lazy(() => import('./story/pages/mobile-tab-bar/MobileTabBarPage'));
const NavBarPage = React.lazy(() => import('./story/pages/nav-bar/NavBarPage'));
const PickerPage = React.lazy(() => import('./story/pages/picker/PickerPage'));
const PinInputPage = React.lazy(() => import('./story/pages/pin-input/PinInputPage'));
const PullToRefreshPage = React.lazy(() => import('./story/pages/pull-to-refresh/PullToRefreshPage'));
const SafeAreaViewPage = React.lazy(() => import('./story/pages/safe-area-view/SafeAreaViewPage'));
const SkeletonListPage = React.lazy(() => import('./story/pages/skeleton-list/SkeletonListPage'));
const StepDotsPage = React.lazy(() => import('./story/pages/step-dots/StepDotsPage'));
const SwipeableListItemPage = React.lazy(() => import('./story/pages/swipeable-list-item/SwipeableListItemPage'));
const TouchRipplePage = React.lazy(() => import('./story/pages/touch-ripple/TouchRipplePage'));
const VirtualListPage = React.lazy(() => import('./story/pages/virtual-list/VirtualListPage'));
const ResizablePage = React.lazy(() => import('./story/pages/resizable/ResizablePage'));
const MoveablePage = React.lazy(() => import('./story/pages/moveable/MoveablePage'));
const DashboardLayoutPage = React.lazy(() => import('./story/pages/dashboard-layout/DashboardLayoutPage'));

const App: React.FC = () => {
    return (
        <StoryThemeProvider>
            <Router>
                <ScrollToTop />
                <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" /></div>}>
                <Routes>
                    <Route
                        path="/"
                        element={
                            <LayoutWrapper>
                                <HighlightsPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/overview"
                        element={
                            <LayoutWrapper>
                                <HomePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/installation"
                        element={
                            <LayoutWrapper>
                                <InstallationPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/mcp-integration"
                        element={
                            <LayoutWrapper>
                                <MCPIntegrationPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/cli-usage"
                        element={
                            <LayoutWrapper>
                                <CliUsagePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/bundle-report"
                        element={
                            <LayoutWrapper>
                                <BundleReportPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/button"
                        element={
                            <LayoutWrapper>
                                <ButtonPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/textinput"
                        element={
                            <LayoutWrapper>
                                <TextInputPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/numericinput"
                        element={
                            <LayoutWrapper>
                                <NumericInputPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/maskedinput"
                        element={
                            <LayoutWrapper>
                                <MaskedInputPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/password"
                        element={
                            <LayoutWrapper>
                                <PasswordPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/textarea"
                        element={
                            <LayoutWrapper>
                                <TextAreaPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/checkbox"
                        element={
                            <LayoutWrapper>
                                <CheckboxPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/multistatecheckbox"
                        element={
                            <LayoutWrapper>
                                <MultiStateCheckboxPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/radiobutton"
                        element={
                            <LayoutWrapper>
                                <RadioButtonPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/selectbutton"
                        element={
                            <LayoutWrapper>
                                <SelectButtonPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/dropdown"
                        element={
                            <LayoutWrapper>
                                <DropdownPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/multiselect"
                        element={
                            <LayoutWrapper>
                                <MultiselectPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/autocomplete"
                        element={
                            <LayoutWrapper>
                                <AutocompletePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/autocomplete-multi"
                        element={
                            <LayoutWrapper>
                                <AutocompleteMultiPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/togglebutton"
                        element={
                            <LayoutWrapper>
                                <ToggleButtonPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/chips"
                        element={
                            <LayoutWrapper>
                                <ChipsPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/daterangepicker"
                        element={
                            <LayoutWrapper>
                                <DateRangePickerPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/fieldlabel"
                        element={
                            <LayoutWrapper>
                                <FieldLabelPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/inputgroup"
                        element={
                            <LayoutWrapper>
                                <InputGroupPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/inputswitch"
                        element={
                            <LayoutWrapper>
                                <InputSwitchPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/tab-view"
                        element={
                            <LayoutWrapper>
                                <TabViewPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/confirm-popover"
                        element={
                            <LayoutWrapper>
                                <ConfirmPopoverPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/overlay-panel"
                        element={
                            <LayoutWrapper>
                                <OverlayPanelPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/modal"
                        element={
                            <LayoutWrapper>
                                <ModalPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/tooltip"
                        element={
                            <LayoutWrapper>
                                <TooltipPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/drag-drop"
                        element={
                            <LayoutWrapper>
                                <DragDropPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/sortable"
                        element={
                            <LayoutWrapper>
                                <SortablePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/splitter"
                        element={
                            <LayoutWrapper>
                                <SplitterPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/table"
                        element={
                            <LayoutWrapper>
                                <TablePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/gantt-chart"
                        element={
                            <LayoutWrapper>
                                <GanttChartPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/kanban-board"
                        element={
                            <LayoutWrapper>
                                <KanbanBoardPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/flow-designer"
                        element={
                            <LayoutWrapper>
                                <FlowDesignerPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/resource-timeline"
                        element={
                            <LayoutWrapper>
                                <ResourceTimelinePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/pdf-toolkit"
                        element={
                            <LayoutWrapper>
                                <PdfToolkitPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/canvas-draw"
                        element={
                            <LayoutWrapper>
                                <CanvasDrawPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/progress-bar"
                        element={
                            <LayoutWrapper>
                                <ProgressBarPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/countdown-timer"
                        element={
                            <LayoutWrapper>
                                <CountdownTimerPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/stepper"
                        element={
                            <LayoutWrapper>
                                <StepperPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/json-editor"
                        element={
                            <LayoutWrapper>
                                <JsonEditorPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/fab-speed-dial"
                        element={
                            <LayoutWrapper>
                                <FabSpeedDialPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/popover"
                        element={
                            <LayoutWrapper>
                                <PopoverPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/context-menu"
                        element={
                            <LayoutWrapper>
                                <ContextMenuPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/snackbar"
                        element={
                            <LayoutWrapper>
                                <SnackbarPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/shimmer"
                        element={
                            <LayoutWrapper>
                                <ShimmerPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/tour"
                        element={
                            <LayoutWrapper>
                                <TourPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/listbox"
                        element={
                            <LayoutWrapper>
                                <ListBoxPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/store/basic"
                        element={
                            <LayoutWrapper>
                                <StoreBasicPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/store/middleware"
                        element={
                            <LayoutWrapper>
                                <StoreMiddlewarePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/store/model"
                        element={
                            <LayoutWrapper>
                                <StoreModelPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/store/slice"
                        element={
                            <LayoutWrapper>
                                <StoreSlicePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/calendar"
                        element={
                            <LayoutWrapper>
                                <CalendarPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/calendar-playground"
                        element={
                            <LayoutWrapper>
                                <CalendarPlaygroundPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/components/deferred-view"
                        element={
                            <LayoutWrapper>
                                <DeferredViewPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/demo"
                        element={
                            <LayoutWrapper>
                                <DemoShowcasePage />
                            </LayoutWrapper>
                        }
                    />
                    <Route
                        path="/icons"
                        element={
                            <LayoutWrapper>
                                <IconsPage />
                            </LayoutWrapper>
                        }
                    />
                    <Route path="/components/tree-view" element={<LayoutWrapper><TreeViewPage /></LayoutWrapper>} />
                    <Route path="/components/tree-table" element={<LayoutWrapper><TreeTablePage /></LayoutWrapper>} />
                    <Route path="/components/column-resizer" element={<LayoutWrapper><ColumnResizerPage /></LayoutWrapper>} />
                    <Route path="/components/timeline" element={<LayoutWrapper><TimelinePage /></LayoutWrapper>} />
                    <Route path="/components/file-upload" element={<LayoutWrapper><FileUploadPage /></LayoutWrapper>} />
                    <Route path="/components/carousel" element={<LayoutWrapper><CarouselPage /></LayoutWrapper>} />
                    <Route path="/components/drawer" element={<LayoutWrapper><DrawerPage /></LayoutWrapper>} />
                    <Route path="/components/breadcrumb" element={<LayoutWrapper><BreadcrumbPage /></LayoutWrapper>} />
                    <Route path="/components/pagination" element={<LayoutWrapper><PaginationPage /></LayoutWrapper>} />
                    <Route path="/components/infinite-scroll" element={<LayoutWrapper><InfiniteScrollPage /></LayoutWrapper>} />
                    <Route path="/components/file-browser" element={<LayoutWrapper><FileBrowserPage /></LayoutWrapper>} />
                    <Route path="/components/notification-center" element={<LayoutWrapper><NotificationCenterPage /></LayoutWrapper>} />
                    <Route path="/components/image-editor" element={<LayoutWrapper><ImageEditorPage /></LayoutWrapper>} />
                    <Route path="/components/slider" element={<LayoutWrapper><SliderPage /></LayoutWrapper>} />
                    <Route path="/components/rating" element={<LayoutWrapper><RatingPage /></LayoutWrapper>} />
                    <Route path="/components/color-picker" element={<LayoutWrapper><ColorPickerPage /></LayoutWrapper>} />
                    <Route path="/components/time-picker" element={<LayoutWrapper><TimePickerPage /></LayoutWrapper>} />
                    <Route path="/components/pivot-table" element={<LayoutWrapper><PivotTablePage /></LayoutWrapper>} />
                    <Route path="/components/page-banner" element={<LayoutWrapper><PageBannerPage /></LayoutWrapper>} />
                    <Route path="/components/menu-nav" element={<LayoutWrapper><MenuNavPage /></LayoutWrapper>} />
                    <Route path="/components/animate-on-view" element={<LayoutWrapper><AnimateOnViewPage /></LayoutWrapper>} />
                    <Route path="/hooks-utils" element={<LayoutWrapper><HooksUtilsPage /></LayoutWrapper>} />
                    <Route path="/components/pivot-table-playground" element={<LayoutWrapper><PivotTablePlaygroundPage /></LayoutWrapper>} />
                    <Route path="/components/lightbox" element={<LayoutWrapper><LightboxPage /></LayoutWrapper>} />
                    <Route path="/components/collapsible-panel" element={<LayoutWrapper><CollapsiblePanelPage /></LayoutWrapper>} />
                    <Route path="/services/dependency-injection" element={<LayoutWrapper><ServicesPage /></LayoutWrapper>} />
                    <Route path="/components/markdown" element={<LayoutWrapper><MarkdownPage /></LayoutWrapper>} />
                    <Route path="/components/week-day-selector" element={<LayoutWrapper><WeekDaySelectorPage /></LayoutWrapper>} />
                    <Route path="/components/card" element={<LayoutWrapper><CardPage /></LayoutWrapper>} />
                    <Route path="/components/accordion" element={<LayoutWrapper><AccordionPage /></LayoutWrapper>} />
                    <Route path="/components/signature-pad" element={<LayoutWrapper><SignaturePadPage /></LayoutWrapper>} />
                    <Route path="/components/tag" element={<LayoutWrapper><TagPage /></LayoutWrapper>} />
                    <Route path="/components/badge" element={<LayoutWrapper><BadgePage /></LayoutWrapper>} />
                    <Route path="/components/chip" element={<LayoutWrapper><ChipPage /></LayoutWrapper>} />
                    <Route path="/components/alert" element={<LayoutWrapper><AlertPage /></LayoutWrapper>} />
                    <Route path="/components/bar-chart" element={<LayoutWrapper><BarChartPage /></LayoutWrapper>} />
                    <Route path="/components/line-chart" element={<LayoutWrapper><LineChartPage /></LayoutWrapper>} />
                    <Route path="/components/donut-chart" element={<LayoutWrapper><DonutChartPage /></LayoutWrapper>} />
                    <Route path="/components/radar-chart" element={<LayoutWrapper><RadarChartPage /></LayoutWrapper>} />
                    <Route path="/components/polar-area-chart" element={<LayoutWrapper><PolarAreaChartPage /></LayoutWrapper>} />
                    <Route path="/components/scatter-chart" element={<LayoutWrapper><ScatterChartPage /></LayoutWrapper>} />
                    <Route path="/components/sparkline" element={<LayoutWrapper><SparklinePage /></LayoutWrapper>} />
                    <Route path="/components/treemap" element={<LayoutWrapper><TreemapPage /></LayoutWrapper>} />
                    <Route path="/components/waffle-chart" element={<LayoutWrapper><WaffleChartPage /></LayoutWrapper>} />
                    <Route path="/components/heatmap" element={<LayoutWrapper><HeatmapPage /></LayoutWrapper>} />
                    <Route path="/components/date-picker" element={<LayoutWrapper><DatePickerPage /></LayoutWrapper>} />
                    <Route path="/components/app-shell" element={<LayoutWrapper><AppShellPage /></LayoutWrapper>} />
                    <Route path="/components/diff-viewer" element={<LayoutWrapper><DiffViewerPage /></LayoutWrapper>} />
                    <Route path="/components/docked-layout" element={<LayoutWrapper><DockedLayoutPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder" element={<LayoutWrapper><ReportBuilderPage /></LayoutWrapper>} />
                    <Route path="/components/report-viewer" element={<LayoutWrapper><ReportViewerPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-playground" element={<LayoutWrapper><ReportBuilderPlaygroundPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples" element={<LayoutWrapper><ReportBuilderExamplesPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/overview" element={<LayoutWrapper><ReportBuilderOverviewPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/tables" element={<LayoutWrapper><ReportBuilderTablesPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/charts" element={<LayoutWrapper><ReportBuilderChartsPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/mixed-charts" element={<LayoutWrapper><ReportBuilderMixedChartsPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/sub-reports" element={<LayoutWrapper><ReportBuilderSubReportsPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/parameters" element={<LayoutWrapper><ReportBuilderParametersPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/variables" element={<LayoutWrapper><ReportBuilderVariablesPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/expressions" element={<LayoutWrapper><ReportBuilderExpressionsPage /></LayoutWrapper>} />
                    <Route path="/components/report-builder-examples/repeater" element={<LayoutWrapper><ReportBuilderRepeaterPage /></LayoutWrapper>} />
                    <Route path="/components/html-editor" element={<LayoutWrapper><HtmlEditorPage /></LayoutWrapper>} />
                    <Route path="/components/knob" element={<LayoutWrapper><KnobPage /></LayoutWrapper>} />
                    <Route path="/components/activity-gauge" element={<LayoutWrapper><ActivityGaugePage /></LayoutWrapper>} />
                    <Route path="/components/split-button" element={<LayoutWrapper><SplitButtonPage /></LayoutWrapper>} />
                    <Route path="/components/toolbar" element={<LayoutWrapper><ToolbarPage /></LayoutWrapper>} />
                    <Route path="/components/dock" element={<LayoutWrapper><DockPage /></LayoutWrapper>} />
                    <Route path="/components/qr-code" element={<LayoutWrapper><QRCodePage /></LayoutWrapper>} />
                    <Route path="/components/qr-scanner" element={<LayoutWrapper><QrScannerPage /></LayoutWrapper>} />
                    <Route path="/components/barcode" element={<LayoutWrapper><BarcodePage /></LayoutWrapper>} />
                    <Route path="/components/command-palette" element={<LayoutWrapper><CommandPalettePage /></LayoutWrapper>} />
                    <Route path="/components/avatar" element={<LayoutWrapper><AvatarPage /></LayoutWrapper>} />
                    <Route path="/components/empty-state" element={<LayoutWrapper><EmptyStatePage /></LayoutWrapper>} />
                    <Route path="/components/password-strength" element={<LayoutWrapper><PasswordStrengthPage /></LayoutWrapper>} />
                    <Route path="/components/password-requirements" element={<LayoutWrapper><PasswordRequirementsPage /></LayoutWrapper>} />
                    <Route path="/components/scroll-to-top" element={<LayoutWrapper><ScrollToTopPage /></LayoutWrapper>} />
                    <Route path="/components/sticky-scroll" element={<LayoutWrapper><StickyScrollPage /></LayoutWrapper>} />
                    <Route path="/components/chat-window" element={<LayoutWrapper><ChatWindowPage /></LayoutWrapper>} />
                    <Route path="/components/chat-themes" element={<LayoutWrapper><ChatThemesPage /></LayoutWrapper>} />
                    <Route path="/components/chat-launcher" element={<LayoutWrapper><ChatLauncherPage /></LayoutWrapper>} />
                    <Route path="/components/chat-conversations" element={<LayoutWrapper><ChatConversationsPage /></LayoutWrapper>} />
                    <Route path="/components/chat-multi" element={<LayoutWrapper><MultiChatPage /></LayoutWrapper>} />
                    <Route path="/components/chat-templates" element={<LayoutWrapper><ChatTemplatesPage /></LayoutWrapper>} />
                    <Route path="/components/action-sheet" element={<LayoutWrapper><ActionSheetPage /></LayoutWrapper>} />
                    <Route path="/components/floating-label-input" element={<LayoutWrapper><FloatingLabelInputPage /></LayoutWrapper>} />
                    <Route path="/components/mobile-tab-bar" element={<LayoutWrapper><MobileTabBarPage /></LayoutWrapper>} />
                    <Route path="/components/nav-bar" element={<LayoutWrapper><NavBarPage /></LayoutWrapper>} />
                    <Route path="/components/picker" element={<LayoutWrapper><PickerPage /></LayoutWrapper>} />
                    <Route path="/components/pin-input" element={<LayoutWrapper><PinInputPage /></LayoutWrapper>} />
                    <Route path="/components/pull-to-refresh" element={<LayoutWrapper><PullToRefreshPage /></LayoutWrapper>} />
                    <Route path="/components/safe-area-view" element={<LayoutWrapper><SafeAreaViewPage /></LayoutWrapper>} />
                    <Route path="/components/skeleton-list" element={<LayoutWrapper><SkeletonListPage /></LayoutWrapper>} />
                    <Route path="/components/step-dots" element={<LayoutWrapper><StepDotsPage /></LayoutWrapper>} />
                    <Route path="/components/swipeable-list-item" element={<LayoutWrapper><SwipeableListItemPage /></LayoutWrapper>} />
                    <Route path="/components/touch-ripple" element={<LayoutWrapper><TouchRipplePage /></LayoutWrapper>} />
                    <Route path="/components/virtual-list" element={<LayoutWrapper><VirtualListPage /></LayoutWrapper>} />
                    <Route path="/components/resizable" element={<LayoutWrapper><ResizablePage /></LayoutWrapper>} />
                    <Route path="/components/moveable" element={<LayoutWrapper><MoveablePage /></LayoutWrapper>} />
                    <Route path="/components/dashboard-layout" element={<LayoutWrapper><DashboardLayoutPage /></LayoutWrapper>} />
                    <Route
                        path="*"
                        element={
                            <LayoutWrapper>
                                <div className="text-center py-16">
                                    <h1 className="text-4xl font-bold text-gray-300 mb-4">Page Not Found</h1>
                                    <p className="text-gray-500">The page you're looking for doesn't exist yet.</p>
                                </div>
                            </LayoutWrapper>
                        }
                    />
                </Routes>
                </Suspense>
            </Router>
        </StoryThemeProvider>
    );
};

export default App;
