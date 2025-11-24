# Design Guidelines: Local Search Grid Mapping Application

## Design Approach

**Selected System**: Material Design 3
**Justification**: This is a data-intensive geospatial analysis tool requiring clear information hierarchy, efficient interaction patterns, and professional credibility. Material Design's emphasis on elevation, containment, and systematic spacing aligns perfectly with the complex overlay of controls, map interface, and data inputs.

**Core Principles**:
- Spatial clarity: Clear visual separation between map canvas and control panels
- Efficient workflows: Minimize clicks for common grid adjustment tasks
- Data visibility: Grid metrics and point counts always visible
- Professional precision: Clean, technical aesthetic that conveys accuracy

## Typography

**Font Stack**: Google Fonts - Roboto (primary), Roboto Mono (numerical data)

- **Headings**: Roboto Medium 500
  - Section titles: 16px
  - Panel headers: 14px
- **Body Text**: Roboto Regular 400
  - Primary interface text: 14px
  - Secondary labels: 12px
- **Data Display**: Roboto Mono Regular 400
  - Coordinates: 13px
  - Grid counts: 14px
  - Measurements: 13px

## Layout System

**Spacing Units**: Tailwind 2, 3, 4, 6, 8 units for consistent rhythm

**Application Structure**:
- Full viewport layout (h-screen) with no scrolling on main view
- Left sidebar: Fixed 360px width with internal scroll
- Map canvas: Flexible remaining width (flex-1)
- Top toolbar: 56px height for primary actions

**Sidebar Organization**:
- Collapsible accordion sections with consistent p-4 internal padding
- Section spacing: space-y-4 between form groups
- Input field spacing: gap-3 for grouped controls

## Component Library

**Icons**: Material Icons (CDN) for consistency with design system

**Navigation & Controls**:
- Sidebar panels with elevated cards (shadow-md)
- Accordion sections with chevron indicators
- Floating action buttons on map for zoom controls (+/-) positioned bottom-right
- Top action bar with "Create Report" (primary button) and "Cancel" (text button)

**Form Elements**:
- Text inputs with floating labels
- Dropdown selects for grid size templates (7x7, 9x9, Custom)
- Number steppers for grid spacing adjustments
- Multi-line textarea for keywords input
- Radio buttons for unit selection (miles/meters)

**Data Display**:
- Status chips showing "49/49 points selected" with subtle background
- Coordinate display cards with monospace font
- Distance measurements in small labels near grid lines

**Map Components**:
- Grid overlay with circular markers at intersections
- Selected points: Filled circles with subtle glow
- Unselected points: Outlined circles
- Center point: Distinct marker (different shape or size)
- Grid lines: Thin stroke with low opacity
- Semi-transparent overlay on sidebar to prevent map bleeding

**Buttons**:
- Primary action button: Elevated with shadow-sm
- Secondary actions: Outlined style
- Icon buttons: Circular with 40px touch target
- Floating map controls: Circular with shadow-lg and white background

**Cards & Containers**:
- Sidebar sections: White background with border-l-4 accent on active section
- Settings panels: Subtle background fill (contrast from white)
- Map attribution: Fixed bottom-left with semi-transparent background

## Map-Specific Design

**Visual Hierarchy**:
- Map occupies dominant visual space (70%+ of viewport)
- Grid overlay clearly visible without overwhelming base map
- Control panels have elevated appearance to "float" above map
- Clear containment boundaries prevent UI elements from bleeding into map area

**Interaction States**:
- Grid points: Hover shows coordinates tooltip
- Draggable grid: Cursor changes to move icon
- Selected area: Subtle highlight on map region
- Loading states: Skeleton screens in sidebar while geocoding

**Responsive Adaptation**:
- Tablet: Sidebar becomes bottom drawer (swipe up to expand)
- Mobile: Full-screen map with floating FAB to open controls sheet

**Grid Visualization**:
- Consistent stroke weight (1-2px) for grid lines
- Point markers: 12px diameter circles
- Selection highlight: 16px outer ring on hover
- Distance labels positioned along grid lines, avoiding marker overlap

This design creates a professional, efficient tool that balances complex functionality with clean visual execution, ensuring users can focus on their geospatial analysis without interface friction.