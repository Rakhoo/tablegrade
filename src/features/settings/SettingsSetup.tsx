import { Alert, Button, Step, StepLabel, Stepper } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useRevalidator } from "react-router";
import { ChevronLeftIcon, ChevronRightIcon } from "../../components/icons";
import { LocationSettings } from "./LocationSettings";
import { SettingsCards } from "./SettingsCards";
import { TABS, type TabKey } from "./settingsTabs";
import { settingsLoader, type SettingsLoaderData } from "./settingsLoader";
import { SetupScreen } from "./SetupScreen";

/** The settings tabs the first setup walks through, in order. */
const STEPS: TabKey[] = ["school", "lessons", "grading", "students", "display"];

/** What each step asks for, below the app name. */
const STEP_INTROS: Partial<Record<TabKey, string>> = {
  school: "Bundesland und ein Schuljahr sind nötig, der Rest ist anpassbar.",
  lessons: "Womit eine Stunde öffnet und der Sitzplan neuer Klassen.",
  grading: "Bewertungssymbole, Punkte und die Berechnung der Noten.",
  students: "Eigenschaften und Dienste für die Schüler.",
  display: "Farben, Bedienung und Ansichten.",
};

/** Data of the cards before the first load. */
const NO_DATA: SettingsLoaderData = {
  schoolClasses: [],
  traits: [],
  duties: [],
};

/** Label of a settings tab. */
const labelOf = (key: TabKey) => TABS.find((tab) => tab.key == key)!.label;

type SettingsSetupProps = {
  /** Whether a school year exists, so the app can open. */
  ready: boolean;
  /** Opens the app. */
  onDone: () => void;
};

/**
 * Last part of the first setup on a device without data: first the federal state and a school
 * year, then the settings tabs step by step, starting with the rest of the school. "Los geht’s"
 * at the bottom skips the rest and opens the app.
 */
export function SettingsSetup({ ready, onDone }: SettingsSetupProps) {
  const [step, setStep] = useState(0);
  const screen = useRef<HTMLElement>(null);
  const data = useSettingsData();
  const last = step == STEPS.length - 1;

  // Until a school year exists only the federal state and the school years show
  if (!ready) {
    return (
      <SetupScreen intro="Fast geschafft: Es fehlt noch das erste Schuljahr.">
        <Alert severity="info">
          Bundesland wählen und ein Schuljahr hinzufügen. Danach folgen die
          übrigen Einstellungen. Alles lässt sich später in den Einstellungen
          ändern.
        </Alert>
        <LocationSettings schoolClasses={data.schoolClasses} />
      </SetupScreen>
    );
  }

  /** Shows another step from its top. */
  const goTo = (index: number) => {
    setStep(index);
    screen.current?.scrollTo({ top: 0 });
  };

  return (
    <SetupScreen
      ref={screen}
      intro={`Fast geschafft: ${STEP_INTROS[STEPS[step]]}`}
      footer={
        <>
          {step > 0 && (
            <Button
              startIcon={<ChevronLeftIcon />}
              onClick={() => goTo(step - 1)}
              className="mr-auto"
            >
              Zurück
            </Button>
          )}
          <Button
            // The main button once there is no further step
            variant={last ? "contained" : "outlined"}
            onClick={onDone}
            data-help="Öffnet die App; die übrigen Schritte lassen sich später in den Einstellungen nachholen."
          >
            Los geht’s
          </Button>
          {!last && (
            <Button
              variant="contained"
              endIcon={<ChevronRightIcon />}
              onClick={() => goTo(step + 1)}
            >
              {labelOf(STEPS[step + 1])}
            </Button>
          )}
        </>
      }
    >
      <Stepper
        activeStep={step}
        alternativeLabel
        data-help="Schritte der Einrichtung, wie die Tabs der Einstellungen."
      >
        {STEPS.map((key) => (
          <Step key={key}>
            <StepLabel>{labelOf(key)}</StepLabel>
          </Step>
        ))}
      </Stepper>
      {step == 0 && (
        <Alert severity="info">
          Alles lässt sich später in den Einstellungen unter den gleichnamigen
          Tabs ändern.
        </Alert>
      )}
      <SettingsCards tab={STEPS[step]} {...data} />
    </SetupScreen>
  );
}

/**
 * The data of the settings cards. The setup is no route of its own, so it loads them itself,
 * again after every change the cards report by reloading the route data.
 */
function useSettingsData() {
  const [data, setData] = useState(NO_DATA);
  const idle = useRevalidator().state == "idle";
  useEffect(() => {
    if (!idle) return;
    let current = true;
    void settingsLoader().then((loaded) => current && setData(loaded));
    return () => {
      current = false;
    };
  }, [idle]);
  return data;
}
