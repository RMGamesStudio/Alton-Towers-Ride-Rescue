/* Incidents: Nemesis Reborn, The Smiler, Oblivion */
'use strict';

(function () {
  const D = OPM.DATA;
  const { choose, multi, sw, toggles, hold, slider, code, bolts, call999 } = OPM.B;

  D.INCIDENTS.push(
    /* ---------------- NEMESIS REBORN ---------------- */
    {
      id: 'nemesis-minor', rideId: 'nemesis-reborn', severity: 0, title: 'Lift chain sensor fault',
      brief: 'The control panel shows sensor L-04 as dead. The lift chain itself reads normal, so the ride is held at the station.',
      steps: [
        choose('Read the panel', 'Chain tension: OK. Sensor L-04: NO SIGNAL. Brakes: OK. What is the fault?',
          ['Lift chain snapped', 'Sensor L-04 fault', 'Brake pads worn', 'Restraint lock jammed'], 1,
          'The panel shows one dead sensor and no mechanical failure.'),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Sensor Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Sensor Power', true, false)], 'Isolate'),
        bolts('Re-seat the sensor', 'Tighten all four bracket bolts to secure sensor L-04.', 4),
        code('Lift reset', 'Upload the reset sequence: SENSOR, LIFT, BRAKE, START.',
          ['SENSOR', 'LIFT', 'BRAKE', 'START'], ['LIFT', 'START', 'SENSOR', 'BRAKE'])
      ]
    },
    {
      id: 'nemesis-medium', rideId: 'nemesis-reborn', severity: 1, title: 'Train stalled on the first inversion',
      brief: 'A train has stopped on the first inversion with guests on board. No injuries reported. Secure the train first.',
      steps: [
        choose('First action', 'A loaded train is stalled on an inversion. What is the first action?',
          ['Tell guests to climb down', 'Isolate drive power and secure the train', 'Restart the lift at once', 'Release all restraints'], 1,
          'Never move guests or restart a stalled train before it is secure.'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Apply isolation'),
        hold('Bleed hydraulic line', 'Bleed the line to safe pressure. Release inside the green zone (40-55%).', 'Line pressure', 40, 55),
        code('Reset sequence', 'Enter: BRAKE, SENSOR, LIFT, START.',
          ['BRAKE', 'SENSOR', 'LIFT', 'START'], ['LIFT', 'BRAKE', 'START', 'SENSOR']),
        choose('Handback check', 'What confirms the ride is safe to reopen?',
          ['Guests look calm', 'Brakes hold, sensors read clear and a test cycle passes', 'The train is empty', 'The lift motor is warm'], 1)
      ]
    },
    {
      id: 'nemesis-major', rideId: 'nemesis-reborn', severity: 2, title: 'Train valleyed in the pit',
      brief: 'A train has valleyed between the loop and the brake run. Guests are on board. A full recovery is needed.',
      steps: [
        multi('Request resources', 'Select all you need for a safe recovery.',
          ['Evacuation team', 'Recovery winch and crane', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate for recovery', 'Switch OFF Traction Power and Lift Motor. Turn Winch Control ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Winch Control', false, true)], 'Isolate'),
        hold('Winch tension', 'Build winch tension into the green zone (45-60%).', 'Winch tension', 45, 60),
        code('Recovery order', 'Enter: RELEASE, WINCH, BRAKE, RESET.',
          ['RELEASE', 'WINCH', 'BRAKE', 'RESET'], ['WINCH', 'RESET', 'RELEASE', 'BRAKE']),
        choose('After the evacuation', 'Guests are off and the train is back in the station. What now?',
          ['Reopen immediately', 'Inspect wheels and track, then run three test cycles', 'Close the park', 'Blame the sensor'], 1)
      ]
    },
    {
      id: 'nemesis-critical', rideId: 'nemesis-reborn', severity: 3, title: 'Restraint opened mid-ride - guest injured',
      brief: 'A restraint released on the lift hill. One guest is injured and the train is stopped. Emergency services are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue can reach the lift. The Ambulance treats the injured guest.'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed hydraulic pressure into the safe zone (25-40%).', 'Hydraulic pressure', 25, 40),
        code('Rescue power order', 'Enter: BRAKE, LIFT, SENSOR, START.',
          ['BRAKE', 'LIFT', 'SENSOR', 'START'], ['START', 'BRAKE', 'SENSOR', 'LIFT']),
        choose('Rescue access', 'Who boards the ride to reach the guest?',
          ['Any nearby guest', 'Trained rescue team in harnesses with a medic', 'Station staff alone', 'Nobody'], 1)
      ]
    },

    /* ---------------- THE SMILER ---------------- */
    {
      id: 'smiler-minor', rideId: 'the-smiler', severity: 0, title: 'Brake sensor warning',
      brief: 'Sensor B-02 on the final brake run is giving intermittent readings. The ride is held.',
      steps: [
        choose('Read the panel', 'Brake runs 1-4: OK. Sensor B-02: INTERMITTENT. Chain: OK. What is the fault?',
          ['Brake pads glazed', 'Sensor B-02 fault', 'Chain snapped', 'Wheel bearing failure'], 1),
        toggles('Isolate the brake system', 'Switch OFF Brake Control and Sensor Bus. Leave Comms ON.',
          [sw('Brake Control', true, false), sw('Comms', true, true), sw('Sensor Bus', true, false)], 'Isolate'),
        bolts('Clean and refit sensor', 'Tighten the five bolts on the sensor housing.', 5),
        code('Brake reset', 'Enter: SENSOR, BRAKE, TEST, RESET.',
          ['SENSOR', 'BRAKE', 'TEST', 'RESET'], ['TEST', 'SENSOR', 'RESET', 'BRAKE'])
      ]
    },
    {
      id: 'smiler-medium', rideId: 'the-smiler', severity: 1, title: 'Train stalled on the lift hill',
      brief: 'A train has stopped halfway up the lift beside the Marmaliser. Guests are on board and calm.',
      steps: [
        choose('First action', 'What is the first action for a stalled lift?',
          ['Send guests down the stairs', 'Isolate drive power and secure the train', 'Reverse the lift', 'Release restraints'], 1),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Charge accumulator', 'Charge the anti-rollback accumulator into the green zone (55-70%).', 'Accumulator', 55, 70),
        code('Lift reset', 'Enter: LIFT JOG, BRAKE, SENSOR, RESET.',
          ['LIFT JOG', 'BRAKE', 'SENSOR', 'RESET'], ['BRAKE', 'RESET', 'LIFT JOG', 'SENSOR']),
        choose('Handback check', 'What must pass before the ride reopens?',
          ['The queue has gone', 'Brake hold, sensors and three test cycles', 'The train is repainted', 'Guests clap'], 1)
      ]
    },
    {
      id: 'smiler-major', rideId: 'the-smiler', severity: 2, title: 'Train stalled upside-down in an inversion',
      brief: 'A train is stalled in the second inversion. Guests are secured but upside-down. This is a complex rescue.',
      steps: [
        multi('Request resources', 'Select all you need for a safe rescue.',
          ['Height rescue team', 'Evacuation harnesses', 'Medical standby', 'Marketing team'], [0, 1, 2], 'Request resources'),
        toggles('Lock the train', 'Switch OFF Traction Power and Drive Motors. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Drive Motors', true, false), sw('Anti-Rollback', false, true)], 'Lock train'),
        hold('Restraint release pressure', 'Set hydraulic pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Evacuation sequence', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'BRAKE', 'HARNESS']),
        choose('Guest evacuation', 'How do guests leave the train?',
          ['Climb along the track alone', 'Rescue team fits harnesses and lowers them one at a time', 'Drop to the ground', 'Wait until morning'], 1)
      ]
    },
    {
      id: 'smiler-critical', rideId: 'the-smiler', severity: 3, title: 'Two-train collision - multiple casualties',
      brief: 'Two trains have collided near the first drop. Multiple casualties are reported. Fire, ambulance and police are needed.',
      steps: [
        call999([0, 1, 2], 'A collision with multiple casualties needs Fire & Rescue, Ambulance and Police.'),
        toggles('Isolate all power', 'Switch OFF Traction Power and Drive Motors. Leave Comms ON.',
          [sw('Traction Power', true, false), sw('Drive Motors', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Release drive pressure', 'Bleed hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Emergency release', 'Enter: BRAKE, RELEASE, LIFT, SENSOR.',
          ['BRAKE', 'RELEASE', 'LIFT', 'SENSOR'], ['LIFT', 'BRAKE', 'SENSOR', 'RELEASE']),
        choose('Your role on arrival', 'What do you do when emergency services arrive?',
          ['Take over medical triage', 'Hand over and give ride isolation status and guest numbers', 'Film the scene', 'Leave the park'], 1)
      ]
    },

    /* ---------------- OBLIVION ---------------- */
    {
      id: 'oblivion-minor', rideId: 'oblivion', severity: 0, title: 'Drop brake pressure warning',
      brief: 'The drop brake line is reading low. The ride is held at the station with no guests on board.',
      steps: [
        choose('Read the panel', 'Brake line pressure: LOW. Accumulator: OK. Compressor: STOPPED. What is the likely fault?',
          ['Brake compressor fault', 'Wheel flat spot', 'Restraint sensor fault', 'Lift chain stretch'], 0),
        toggles('Isolate brakes', 'Switch OFF Brake Compressor and Brake Control. Leave Station Controls ON.',
          [sw('Brake Compressor', true, false), sw('Station Controls', true, true), sw('Brake Control', true, false)], 'Isolate'),
        slider('Set brake line pressure', 'Set the pressure into the green zone (48-52 bar), then confirm.', 'Brake line pressure', 0, 100, 48, 52, 62, ' bar'),
        code('Brake reset', 'Enter: BRAKE, TEST, SENSOR, RESET.',
          ['BRAKE', 'TEST', 'SENSOR', 'RESET'], ['SENSOR', 'RESET', 'BRAKE', 'TEST'])
      ]
    },
    {
      id: 'oblivion-medium', rideId: 'oblivion', severity: 1, title: 'Holding brake fault at the drop',
      brief: 'The holding brake at the drop is not engaging. A train is held at the station.',
      steps: [
        choose('First action', 'The holding brake at the drop will not engage. What first?',
          ['Send a test train', 'Isolate the brake system and secure the train', 'Restart the lift', 'Reset the restraint locks'], 1),
        toggles('Isolate the drop', 'Switch OFF Brake Power and Drive. Turn Holding Brake ON.',
          [sw('Brake Power', true, false), sw('Drive', true, false), sw('Holding Brake', false, true)], 'Isolate'),
        slider('Brake accumulator', 'Set the accumulator pressure into the green zone (45-55 bar).', 'Accumulator pressure', 0, 100, 45, 55, 70, ' bar'),
        code('Brake test', 'Enter: BRAKE, HOLD, TEST, RESET.',
          ['BRAKE', 'HOLD', 'TEST', 'RESET'], ['HOLD', 'RESET', 'BRAKE', 'TEST']),
        choose('Final test', 'The brake holds on test. What is the last step?',
          ['Reopen the ride', 'Run a full test cycle and record the result', 'Send guests to X-Sector', 'Turn the lights off'], 1)
      ]
    },
    {
      id: 'oblivion-major', rideId: 'oblivion', severity: 2, title: 'Train stuck in the tunnel after the drop',
      brief: 'A train stopped in the tunnel after the drop. Guests are on board. The tunnel is dark.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.',
          ['Evacuation team', 'Portable tunnel lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the tunnel', 'Switch OFF Traction Power. Turn Tunnel Lights ON. Leave Comms ON.',
          [sw('Traction Power', true, false), sw('Tunnel Lights', false, true), sw('Comms', true, true)], 'Secure tunnel'),
        hold('Release brake pressure', 'Bleed brake pressure into the green zone (35-50%).', 'Brake pressure', 35, 50),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Evacuation route', 'How should guests walk out?',
          ['Along the track', 'Along the lit walkway with the evacuation team', 'Through the tunnel doors alone', 'They should stay seated'], 1)
      ]
    },
    {
      id: 'oblivion-critical', rideId: 'oblivion', severity: 3, title: 'Brake failure - train struck the tunnel barrier',
      brief: 'The drop brake failed and the train struck the tunnel barrier. Guests are injured. Emergency services are needed.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the tunnel rescue. Ambulance for the injured guests.'),
        toggles('Isolate the tunnel', 'Switch OFF Traction Power and Brake Power. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Brake Power', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Emergency brake release', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Emergency reset', 'Enter: LIGHTS, BRAKE, RELEASE, RESET.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'RESET'], ['RELEASE', 'LIGHTS', 'RESET', 'BRAKE']),
        choose('Handover', 'What does the fire officer need from you first?',
          ['The ride timetable', 'Isolation confirmed and guest numbers on the train', 'A cup of tea', 'The queue length'], 1)
      ]
    }
  );
})();
