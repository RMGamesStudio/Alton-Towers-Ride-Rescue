/* Incidents: The Skyride, Marauder's Mayhem */
'use strict';

(function () {
  const D = OPM.DATA;
  const { choose, multi, sw, toggles, hold, slider, code, bolts, call999 } = OPM.B;

  D.INCIDENTS.push(
    /* ---------------- THE SKYRIDE ---------------- */
    {
      id: 'skyride-minor', rideId: 'skyride', severity: 0, title: 'Cabin door sensor fault',
      brief: 'Cabin 7 is reporting a door fault and will not leave the station.',
      steps: [
        choose('Read the panel', 'Cabin 7 door: OPEN. Cabin 7 sensor: FAULT. Line: OK. What is the fault?',
          ['Door sensor fault on cabin 7', 'Cable failure', 'Tower motor fault', 'Brake fault'], 0),
        toggles('Isolate cabin 7', 'Switch OFF Cabin 7 Power and Door Drive. Leave Comms ON.',
          [sw('Cabin 7 Power', true, false), sw('Comms', true, true), sw('Door Drive', true, false)], 'Isolate'),
        bolts('Refit door sensor', 'Tighten all four bolts on the cabin 7 door sensor.', 4),
        code('Cabin reset', 'Enter: SENSOR, DOOR, CABIN 7, RESET.',
          ['SENSOR', 'DOOR', 'CABIN 7', 'RESET'], ['CABIN 7', 'RESET', 'SENSOR', 'DOOR'])
      ]
    },
    {
      id: 'skyride-medium', rideId: 'skyride', severity: 1, title: 'Cable tension warning',
      brief: 'The cable tension warning has tripped. The line is stopped and cabins are held at the stations.',
      steps: [
        choose('First action', 'The cable tension warning has tripped. What first?',
          ['Run the line at full speed', 'Hold the line drive and isolate the line', 'Evacuate the park', 'Ignore the warning'], 1),
        toggles('Isolate the line', 'Switch OFF Line Drive. Turn Auxiliary Power ON. Leave Comms ON.',
          [sw('Line Drive', true, false), sw('Auxiliary Power', false, true), sw('Comms', true, true)], 'Isolate'),
        slider('Cable tension', 'Set cable tension into the green zone (72-76 kN).', 'Cable tension', 60, 90, 72, 76, 65, ' kN'),
        code('Line reset', 'Enter: TENSION, DRIVE, TEST, RESET.',
          ['TENSION', 'DRIVE', 'TEST', 'RESET'], ['DRIVE', 'RESET', 'TENSION', 'TEST']),
        choose('Handback', 'Tension is correct. What next?',
          ['Reopen immediately', 'Run the line empty for two full circuits and check the tension log', 'Send guests in the first cabin', 'Switch auxiliary power off'], 1)
      ]
    },
    {
      id: 'skyride-major', rideId: 'skyride', severity: 2, title: 'Skyride stopped - cabins stranded',
      brief: 'The line has stopped with cabins stranded between towers. Guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.',
          ['Evacuation team', 'Tower rescue kit', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the line', 'Switch OFF Line Drive. Turn Auxiliary Power ON. Leave Comms ON.',
          [sw('Line Drive', true, false), sw('Auxiliary Power', false, true), sw('Comms', true, true)], 'Secure line'),
        hold('Auxiliary line speed', 'Bring the auxiliary drive into the green zone (25-35%).', 'Line speed', 25, 35),
        code('Evacuation order', 'Enter: BRAKE, AUX, RELEASE, EVAC.',
          ['BRAKE', 'AUX', 'RELEASE', 'EVAC'], ['AUX', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Cabin evacuation', 'How do guests leave a stranded cabin?',
          ['Climb down the cable', 'With the tower rescue team using harnesses and lowering equipment', 'Jump into the trees', 'Wait until night'], 1)
      ]
    },
    {
      id: 'skyride-critical', rideId: 'skyride', severity: 3, title: 'Cabin derailed at tower - rescue required',
      brief: 'A cabin has come off the line at a tower and is hanging at an angle. Guests are injured.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the height rescue. Ambulance for the injured guests.'),
        toggles('Isolate the line', 'Switch OFF Line Drive. Turn Auxiliary Power ON. Leave Comms ON.',
          [sw('Line Drive', true, false), sw('Auxiliary Power', false, true), sw('Comms', true, true)], 'Isolate'),
        hold('Cabin brake pressure', 'Set cabin brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'BRAKE', 'HARNESS']),
        choose('Handover', 'What do you hand to the incident commander first?',
          ['Line isolation status, cabin number and guest count', 'A coffee', 'The timetable', 'The ticket queue'], 0)
      ]
    },

    /* ---------------- MARAUDER'S MAYHEM ---------------- */
    {
      id: 'marauders-minor', rideId: 'marauders-mayhem', severity: 0, title: 'Hydraulic seal leak',
      brief: 'A hydraulic seal is leaking and the barrel ride is held at the station.',
      steps: [
        choose('Read the panel', 'Hydraulic pressure: LOW. Seal 2: LEAK. Motor: OK. What is the cause?',
          ['Hydraulic seal leak', 'Motor failure', 'Brake failure', 'Loose wheel'], 0),
        toggles('Isolate the hydraulics', 'Switch OFF Hydraulic Pump and Barrel Drive. Leave Station Controls ON.',
          [sw('Hydraulic Pump', true, false), sw('Station Controls', true, true), sw('Barrel Drive', true, false)], 'Isolate'),
        bolts('Tighten seal housing', 'Tighten all four bolts on the seal housing.', 4),
        slider('Hydraulic pressure', 'Set hydraulic pressure into the green zone (30-35 bar).', 'Hydraulic pressure', 0, 60, 30, 35, 22, ' bar')
      ]
    },
    {
      id: 'marauders-medium', rideId: 'marauders-mayhem', severity: 1, title: 'Barrel restraint stuck',
      brief: 'A barrel restraint is stuck in the locked position with a guest inside.',
      steps: [
        choose('First action', 'A restraint is stuck with a guest in the barrel. What first?',
          ['Force the restraint open', 'Isolate the barrel drive and release hydraulic pressure', 'Spin the barrel', 'Call the guest\'s parents'], 1),
        toggles('Isolate the ride', 'Switch OFF Barrel Drive and Hydraulic Pump. Leave Comms ON.',
          [sw('Barrel Drive', true, false), sw('Comms', true, true), sw('Hydraulic Pump', true, false)], 'Isolate'),
        hold('Release hydraulic pressure', 'Bleed pressure into the green zone (15-25%).', 'Pressure', 15, 25),
        code('Restraint reset', 'Enter: PRESSURE, RELEASE, LOCK, RESET.',
          ['PRESSURE', 'RELEASE', 'LOCK', 'RESET'], ['LOCK', 'PRESSURE', 'RESET', 'RELEASE']),
        choose('Guest care', 'The guest is free and unhurt. What next?',
          ['Send them back to the queue', 'Reassure them and log the incident before testing the restraint', 'Close the park', 'Ignore it'], 1)
      ]
    },
    {
      id: 'marauders-major', rideId: 'marauders-mayhem', severity: 2, title: 'Main drive fault - guests stuck in barrels',
      brief: 'The main drive has failed with guests locked in the barrels. The ride cannot spin or release.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.',
          ['Evacuation team', 'Manual release keys', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the drive', 'Switch OFF Main Drive and Hydraulic Pump. Turn Evac Lighting ON.',
          [sw('Main Drive', true, false), sw('Hydraulic Pump', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Manual release pressure', 'Set manual release pressure into the green zone (15-25%).', 'Release pressure', 15, 25),
        code('Evacuation order', 'Enter: RELEASE, UNLOCK, OPEN, EVAC.',
          ['RELEASE', 'UNLOCK', 'OPEN', 'EVAC'], ['UNLOCK', 'EVAC', 'RELEASE', 'OPEN']),
        choose('Guest exit', 'How do guests get out of the barrels?',
          ['Climb over the fence', 'Staff open each barrel with the manual keys, one barrel at a time', 'Wait for the drive to restart', 'Push the barrels by hand'], 1)
      ]
    },
    {
      id: 'marauders-critical', rideId: 'marauders-mayhem', severity: 3, title: 'Fire in the drive house',
      brief: 'Fire has broken out in the drive house beside the ride. Guests are in the queue and in barrels.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire. Ambulance for smoke inhalation.'),
        toggles('Isolate the plant', 'Switch OFF Main Drive, Hydraulic Pump and Fuel Valve.',
          [sw('Main Drive', true, false), sw('Hydraulic Pump', true, false), sw('Fuel Valve', true, false)], 'Isolate'),
        code('Evacuation order', 'Enter: ALARM, UNLOCK, OPEN, EVAC.',
          ['ALARM', 'UNLOCK', 'OPEN', 'EVAC'], ['UNLOCK', 'EVAC', 'ALARM', 'OPEN']),
        choose('Fire service handover', 'What do you hand to the fire officer first?',
          ['Isolation status, guest count and hydrant locations', 'A coffee', 'The queue time', 'The menu'], 0)
      ]
    }
  );
})();
