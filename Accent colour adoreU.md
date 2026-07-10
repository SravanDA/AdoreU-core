# Accent Colours AdoreU

These are the official AdoreU accent colors as provided in the design specification. They have been implemented in the application's global theme for use across UI components, particularly for appointment status indicators.

## Color Palette

| Color Name | Hex Code  | Tailwind Variable | Status Mapping |
| :--- | :--- | :--- | :--- |
| **FLUFF** | `#f4b5de` | `adu-fluff` | Confirmed |
| **POISON** | `#dff700` | `adu-poison` | In Service |
| **BUSY** | `#fa58a7` | `adu-busy` | Completed |
| **ZOOM** | `#3f22ec` | `adu-zoom` | Booked |
| **MEETING** | `#05e27d` | `adu-meeting` | Checked In |
| **GIRAFFE** | `#efca62` | `adu-giraffe` | Cancelled |

## Usage

These colors are fully integrated into the Tailwind v4 theme configuration (`src/app/globals.css`). 
You can use them in any Tailwind class using the standard prefix.

**Examples:**
- `text-adu-fluff`
- `bg-adu-zoom`
- `border-adu-poison`
- `hover:bg-adu-meeting/20`
