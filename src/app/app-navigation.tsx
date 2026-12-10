import type { ReactNode } from "react";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import Image from "next/image";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";

type AppSection =
  "movimenti" | "categorie" | "spese-ricorrenti" | "report" | "report-annuale";
type NavigationSection = AppSection | "profilo";
type NavigationHrefs = Partial<Record<AppSection, string>>;

const LINKS: {
  section: AppSection;
  label: string;
  desktopLabel?: string;
  href: string;
  icon: ReactNode;
}[] = [
  {
    section: "movimenti",
    label: "Movimenti",
    href: "/",
    icon: <HomeOutlinedIcon />,
  },
  {
    section: "spese-ricorrenti",
    label: "Ricorrenti",
    desktopLabel: "Spese ricorrenti",
    href: "/spese-ricorrenti",
    icon: <CalendarMonthOutlinedIcon />,
  },
  {
    section: "report",
    label: "Mensile",
    desktopLabel: "Report mensile",
    href: "/report",
    icon: <AssessmentOutlinedIcon />,
  },
  {
    section: "report-annuale",
    label: "Annuale",
    desktopLabel: "Report annuale",
    href: "/report/annuale",
    icon: <CalendarMonthOutlinedIcon />,
  },
  {
    section: "categorie",
    label: "Categorie",
    href: "/categorie",
    icon: <CategoryOutlinedIcon />,
  },
];

export function AppNavigation({
  current,
  hrefs,
}: {
  current: NavigationSection;
  hrefs?: NavigationHrefs;
}) {
  return (
    <>
      <Box
        component="header"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: 1,
          borderColor: "divider",
          pb: 1,
          mb: 2,
        }}
      >
        <Link
          href="/"
          aria-label="Vai alla home Saldino"
          style={{ display: "flex", alignItems: "center" }}
        >
          <Image
            src="/saldino-logo-v2.png"
            alt="Saldino"
            width={1024}
            height={330}
            sizes="(max-width: 600px) 44vw, 190px"
            loading="eager"
            style={{
              display: "block",
              width: "clamp(150px, 44vw, 190px)",
              height: "auto",
            }}
          />
        </Link>
        <IconButton
          href="/profilo"
          aria-label="Profilo"
          aria-current={current === "profilo" ? "page" : undefined}
          color={current === "profilo" ? "primary" : "default"}
        >
          <AccountCircleOutlinedIcon />
        </IconButton>
      </Box>
      <Box component="nav" aria-label="Navigazione principale">
        <Box
          sx={{
            display: { xs: "none", sm: "flex" },
            flexWrap: "wrap",
            gap: 0.5,
            width: "fit-content",
            mb: 2,
          }}
        >
          {LINKS.map(({ section, label, desktopLabel, href }) => (
            <Button
              key={section}
              href={hrefs?.[section] ?? href}
              variant={current === section ? "contained" : "text"}
              aria-current={current === section ? "page" : undefined}
              size="small"
            >
              {desktopLabel ?? label}
            </Button>
          ))}
        </Box>
        <Paper
          elevation={8}
          sx={{
            display: { xs: "block", sm: "none" },
            position: "fixed",
            zIndex: "appBar",
            right: 0,
            bottom: 0,
            left: 0,
            pb: "env(safe-area-inset-bottom)",
            borderTop: 1,
            borderColor: "divider",
            overflowX: "auto",
            overflowY: "hidden",
            overscrollBehaviorX: "contain",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <BottomNavigation
            value={current}
            showLabels
            sx={{
              width: "max-content",
              minWidth: "100%",
              height: 64,
              justifyContent: "flex-start",
            }}
          >
            {LINKS.map(({ section, label, href, icon }) => (
              <BottomNavigationAction
                key={section}
                value={section}
                label={label}
                icon={icon}
                href={hrefs?.[section] ?? href}
                aria-current={current === section ? "page" : undefined}
                sx={{
                  flex: "0 0 clamp(72px, 25vw, 150px)",
                  minWidth: 0,
                  px: 0.5,
                }}
              />
            ))}
          </BottomNavigation>
        </Paper>
      </Box>
    </>
  );
}
