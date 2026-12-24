/* Incidents: Wicker Man, Galactica, Rita, Thirteen */
'use strict';

(function () {
  const D = OPM.DATA;
  const { choose, multi, sw, toggles, hold, slider, code, bolts, call999 } = OPM.B;

  D.INCIDENTS.push(
    /* ---------------- WICKER MAN ---------------- */
    {
      id: 'wicker-man-minor', rideId: 'wicker-man', severity: 0, title: 'Lift motor temperature warning',
      brief: 'The lift motor is running hot and the coolant pump is not holding pressure. The ride is held.',
      steps: [
        choose('Read the panel', 'Lift motor: 104 C. Coolant pressure: LOW. Coolant pump: FAULT. What is the cause?',
          ['Track fire', 'Coolant pump fault', 'Brake pad wear', 'Loose wheel'], 1),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Coolant Pump. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Coolant Pump', true, false)], 'Isolate'),
        slider('Coolant pressure', 'Set coolant pressure into the green zone (2.5-3.0 bar).', 'Coolant pressure', 0, 5, 2.5, 3.0, 1.2, ' bar'),
        code('Lift reset', 'Enter: PUMP, COOLANT, LIFT, RESET.',
          ['PUMP', 'COOLANT', 'LIFT', 'RESET'], ['LIFT', 'RESET', 'PUMP', 'COOLANT'])
      ]
    },
    {
      id: 'wicker-man-medium', rideId: 'wicker-man', severity: 1, title: 'Brake run fault',
      brief: 'A brake caliper on the final run is loose and the brake test has failed. A train is held at the station.',
      steps: [
        choose('First action', 'The brake test has failed. What is the first action?',
          ['Send a loaded train', 'Isolate the brake system and hold the train', 'Increase lift speed', 'Ignore the warning'], 1),
        toggles('Isolate brakes', 'Switch OFF Brake Power and Drive. Turn Holding Brake ON.',
          [sw('Brake Power', true, false), sw('Drive', true, false), sw('Holding Brake', false, true)], 'Isolate'),
        bolts('Tighten caliper bolts', 'Tighten all four brake caliper bolts.', 4),
        hold('Brake pressure test', 'Hold the test and release inside the green zone (45-60%).', 'Brake pressure', 45, 60),
        code('Brake reset', 'Enter: BRAKE, HOLD, TEST, RESET.',
          ['BRAKE', 'HOLD', 'TEST', 'RESET'], ['TEST', 'BRAKE', 'RESET', 'HOLD'])
      ]
    },
    {
      id: 'wicker-man-major', rideId: 'wicker-man', severity: 2, title: 'Smoke reported from the lift structure',
      brief: 'Smoke is coming from the wooden lift structure. Guests are on board. Treat it as a fire risk.',
      steps: [
        multi('Request resources', 'Select all you need for a fire risk with guests on board.',
          ['Fire & Rescue', 'Evacuation team', 'Medical standby', 'Maintenance stores'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Evac Lighting ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Evacuation pressure', 'Set hydraulic evacuation pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, RELEASE, EVAC, RESET.',
          ['BRAKE', 'RELEASE', 'EVAC', 'RESET'], ['EVAC', 'BRAKE', 'RESET', 'RELEASE']),
        choose('Smoke clears', 'The smoke clears to a small scorch mark. What now?',
          ['Reopen the ride', 'Keep it closed, call the fire investigator and inspect the structure', 'Just repaint it', 'Open only the first drop'], 1)
      ]
    },
    {
      id: 'wicker-man-critical', rideId: 'wicker-man', severity: 3, title: 'Fire on the lift hill',
      brief: 'Fire has taken hold on the wooden lift structure. Guests are being evacuated. Fire and ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire and rescue. Ambulance for smoke inhalation.'),
        toggles('Isolate all power', 'Switch OFF Traction Power, Lift Motor and Brake Power.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Brake Power', true, false)], 'Cut power'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Emergency release', 'Enter: BRAKE, RELEASE, EVAC, RESET.',
          ['BRAKE', 'RELEASE', 'EVAC', 'RESET'], ['RESET', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Fire service handover', 'What do you hand to the fire service first?',
          ['A coffee', 'Isolation status, guest count and structure layout', 'The day\'s takings', 'Nothing'], 1)
      ]
    },

    /* ---------------- GALACTICA ---------------- */
    {
      id: 'galactica-minor', rideId: 'galactica', severity: 0, title: 'Restraint sensor error',
      brief: 'Restraint seat 3 is not reporting a locked status. The train is held in the station.',
      steps: [
        choose('Read the panel', 'Seats 1, 2 and 4: LOCKED. Seat 3: NO SIGNAL. What is the fault?',
          ['Restraint sensor on seat 3', 'Brake failure', 'Lift chain fault', 'Flat wheel'], 0),
        toggles('Isolate the station', 'Switch OFF Station Power and Restraint Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Comms', true, true), sw('Restraint Bus', true, false)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on the seat 3 restraint sensor.', 4),
        code('Restraint reset', 'Enter: SENSOR, SEAT 3, LOCK, RESET.',
          ['SENSOR', 'SEAT 3', 'LOCK', 'RESET'], ['LOCK', 'SENSOR', 'RESET', 'SEAT 3'])
      ]
    },
    {
      id: 'galactica-medium', rideId: 'galactica', severity: 1, title: 'Station power dip - trains held',
      brief: 'The station lost mains power and switched to backup. Trains are held on the brake run.',
      steps: [
        choose('First action', 'Mains power has dropped. What is the first action?',
          ['Start the backup generator', 'Tell guests to leave', 'Restart the lift', 'Open the restraints'], 0),
        toggles('Switch to backup', 'Switch OFF Utility Power. Turn Generator ON. Leave Comms ON.',
          [sw('Utility Power', true, false), sw('Generator', false, true), sw('Comms', true, true)], 'Switch to backup'),
        slider('Generator frequency', 'Set the generator frequency into the green zone (49.8-50.2 Hz).', 'Frequency', 48, 52, 49.8, 50.2, 49.0, ' Hz'),
        code('Station reset', 'Enter: POWER, GEN, TEST, RESET.',
          ['POWER', 'GEN', 'TEST', 'RESET'], ['GEN', 'RESET', 'POWER', 'TEST']),
        choose('Handback', 'The station is stable. What next?',
          ['Reopen immediately', 'Run a full test cycle and check the backup log', 'Switch the generator off', 'Send guests home'], 1)
      ]
    },
    {
      id: 'galactica-major', rideId: 'galactica', severity: 2, title: 'Train stopped on the lift in flying position',
      brief: 'A train is stopped on the lift in flying position. Guests are on board and face down.',
      steps: [
        multi('Request resources', 'Select all you need for the rescue.',
          ['Height rescue team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Rescue sequence', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'BRAKE', 'HARNESS']),
        choose('Guest evacuation', 'How do guests leave the train?',
          ['Unclip themselves', 'Rescue team fits harnesses and lowers them one at a time', 'Slide down the lift', 'Stay until morning'], 1)
      ]
    },
    {
      id: 'galactica-critical', rideId: 'galactica', severity: 3, title: 'Restraint opened mid-ride - guest injured',
      brief: 'A restraint failed to stay locked in the flying position. A guest is injured on the lift hill.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the lift rescue. Ambulance for the injured guest.'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (25-40%).', 'Hydraulic pressure', 25, 40),
        code('Rescue sequence', 'Enter: BRAKE, LIFT, SENSOR, START.',
          ['BRAKE', 'LIFT', 'SENSOR', 'START'], ['SENSOR', 'START', 'BRAKE', 'LIFT']),
        choose('Rescue access', 'Who boards the lift to reach the guest?',
          ['A trained rescue team with a medic', 'Nearby guests', 'Station staff alone', 'Nobody'], 0)
      ]
    },

    /* ---------------- RITA ---------------- */
    {
      id: 'rita-minor', rideId: 'rita', severity: 0, title: 'Launch sensor fault',
      brief: 'The launch gate sensor is not reading clear. The launch is held at the station.',
      steps: [
        choose('Read the panel', 'Launch accumulator: OK. Launch gate sensor: BLOCKED. Tires: OK. What is the fault?',
          ['Flat tire', 'Launch gate sensor fault', 'Brake failure', 'Lift chain fault'], 1),
        toggles('Isolate the launch', 'Switch OFF Launch Drive and Launch Power. Leave Comms ON.',
          [sw('Launch Drive', true, false), sw('Comms', true, true), sw('Launch Power', true, false)], 'Isolate'),
        slider('Launch accumulator', 'Set accumulator pressure into the green zone (60-65 bar).', 'Accumulator pressure', 40, 80, 60, 65, 52, ' bar'),
        code('Launch reset', 'Enter: SENSOR, LAUNCH, TEST, RESET.',
          ['SENSOR', 'LAUNCH', 'TEST', 'RESET'], ['LAUNCH', 'RESET', 'SENSOR', 'TEST'])
      ]
    },
    {
      id: 'rita-medium', rideId: 'rita', severity: 1, title: 'Launch abort - train rolled back to station',
      brief: 'A launch aborted and the train rolled back into the station. Guests are shaken but unhurt.',
      steps: [
        choose('First action', 'A train has rolled back after a launch abort. What first?',
          ['Launch again', 'Hold the station brakes and isolate the launch drive', 'Tell guests to step out', 'Reset the restraint locks'], 1),
        toggles('Isolate the launch', 'Switch OFF Launch Drive and Boost Power. Turn Station Brakes ON.',
          [sw('Launch Drive', true, false), sw('Boost Power', true, false), sw('Station Brakes', false, true)], 'Isolate'),
        hold('Bleed boost pressure', 'Release boost pressure into the green zone (10-20%).', 'Boost pressure', 10, 20),
        code('Rollback reset', 'Enter: BRAKE, LAUNCH, SENSOR, RESET.',
          ['BRAKE', 'LAUNCH', 'SENSOR', 'RESET'], ['SENSOR', 'RESET', 'BRAKE', 'LAUNCH']),
        choose('Handback check', 'What must pass before Rita reopens?',
          ['A single test launch', 'Brake check and three test launches', 'The weather must change', 'A guest signature'], 1)
      ]
    },
    {
      id: 'rita-major', rideId: 'rita', severity: 2, title: 'Train stalled in the launch tunnel',
      brief: 'A train has stopped inside the launch tunnel. Guests are on board. The tunnel is tight and dark.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.',
          ['Evacuation team', 'Tunnel lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the tunnel', 'Switch OFF Launch Power and Launch Drive. Turn Tunnel Lights ON.',
          [sw('Launch Power', true, false), sw('Launch Drive', true, false), sw('Tunnel Lights', false, true)], 'Secure tunnel'),
        hold('Release launch pressure', 'Bleed launch pressure into the green zone (15-25%).', 'Launch pressure', 15, 25),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['RELEASE', 'LIGHTS', 'EVAC', 'BRAKE']),
        choose('Evacuation route', 'How do guests leave the tunnel?',
          ['Walk along the launch track', 'Walk out with the evacuation team along the lit walkway', 'Wait in the train', 'Crawl under the train'], 1)
      ]
    },
    {
      id: 'rita-critical', rideId: 'rita', severity: 3, title: 'Launch cable snapped - train stalled at speed',
      brief: 'The launch cable has snapped. The train stopped hard in the launch straight. Guests report neck and chest injuries.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the tunnel rescue. Ambulance for the injured guests.'),
        toggles('Isolate the launch', 'Switch OFF Launch Power, Launch Drive and Boost Power.',
          [sw('Launch Power', true, false), sw('Launch Drive', true, false), sw('Boost Power', true, false)], 'Isolate'),
        hold('Release launch pressure', 'Bleed launch pressure into the green zone (15-25%).', 'Launch pressure', 15, 25),
        code('Emergency release', 'Enter: BRAKE, RELEASE, EVAC, RESET.',
          ['BRAKE', 'RELEASE', 'EVAC', 'RESET'], ['EVAC', 'RESET', 'BRAKE', 'RELEASE']),
        choose('Handover', 'What does the incident commander need from you first?',
          ['Guest medical records', 'Isolation confirmed and the number of guests on board', 'The launch speed log only', 'A cup of tea'], 1)
      ]
    },

    /* ---------------- THIRTEEN ---------------- */
    {
      id: 'thirteen-minor', rideId: 'thirteen', severity: 0, title: 'Drop track sensor fault',
      brief: 'The drop track lock sensor is not confirming. The ride is held before the crypt.',
      steps: [
        choose('Read the panel', 'Drop track lock: NO CONFIRM. Hydraulics: OK. Lift: OK. What is the fault?',
          ['Drop track lock sensor', 'Lift chain snapped', 'Brake failure', 'Restraint fault'], 0),
        toggles('Isolate the drop track', 'Switch OFF Drop Track Drive and Sensor Power. Leave Station Controls ON.',
          [sw('Drop Track Drive', true, false), sw('Station Controls', true, true), sw('Sensor Power', true, false)], 'Isolate'),
        bolts('Refit sensor', 'Tighten all four bolts on the drop track lock sensor.', 4),
        code('Drop track reset', 'Enter: SENSOR, LOCK, DROP, RESET.',
          ['SENSOR', 'LOCK', 'DROP', 'RESET'], ['DROP', 'RESET', 'SENSOR', 'LOCK'])
      ]
    },
    {
      id: 'thirteen-medium', rideId: 'thirteen', severity: 1, title: 'Drop track failed to reset',
      brief: 'The drop track did not return to its upper position after the last train. The ride is held.',
      steps: [
        choose('First action', 'The drop track has not reset. What is the first action?',
          ['Send another train', 'Isolate the drop track drive and hold the ride', 'Push the track up by hand', 'Reset the restraints'], 1),
        toggles('Isolate the drop track', 'Switch OFF Lift Motor and Drop Track Drive. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Drop Track Drive', true, false)], 'Isolate'),
        slider('Drop track pressure', 'Set drop track hydraulic pressure into the green zone (50-60 bar).', 'Hydraulic pressure', 0, 100, 50, 60, 38, ' bar'),
        code('Drop track reset', 'Enter: LIFT, DROP, TEST, RESET.',
          ['LIFT', 'DROP', 'TEST', 'RESET'], ['DROP', 'RESET', 'LIFT', 'TEST']),
        choose('Handback', 'It resets on test. What is the last step?',
          ['Reopen the ride', 'Run three test cycles with the drop track and record the result', 'Send guests to the crypt', 'Turn the lights off'], 1)
      ]
    },
    {
      id: 'thirteen-major', rideId: 'thirteen', severity: 2, title: 'Train stuck in the drop-track chamber',
      brief: 'A train is stuck in the crypt on the drop track. Guests are on board in the dark.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.',
          ['Evacuation team', 'Portable lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the crypt', 'Switch OFF Drop Track Drive and Lift Motor. Turn Crypt Lights ON.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Crypt Lights', false, true)], 'Secure crypt'),
        hold('Release lock pressure', 'Bleed lock pressure into the green zone (35-50%).', 'Lock pressure', 35, 50),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Guest evacuation', 'How do guests leave the crypt?',
          ['Along the track in the dark', 'With the evacuation team along the lit walkway', 'One at a time alone', 'Stay in the train'], 1)
      ]
    },
    {
      id: 'thirteen-critical', rideId: 'thirteen', severity: 3, title: 'Train fell from drop track - injuries',
      brief: 'The drop track released early and the train fell to the lower level. Multiple injuries are reported.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the rescue. Ambulance for the injured guests.'),
        toggles('Isolate the ride', 'Switch OFF Drop Track Drive, Lift Motor and Traction Power.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release lock pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Rescue order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'LIGHTS', 'BRAKE']),
        choose('Handover', 'What do you give the incident commander first?',
          ['Isolation status, guest numbers and the crypt layout', 'The queue time', 'A coffee', 'The ride photos'], 0)
      ]
    }
  );
})();
