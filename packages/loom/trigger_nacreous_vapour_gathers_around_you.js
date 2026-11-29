// TOUCH HOURGLASS (#544): anything sent while the vapour gathers breaks it
// ("Your concentration falters…"). Paused until it moves you or falters.
// Atlas pauses for it too when a walk touches the hourglass (AT.walkPause);
// this covers touching it by hand.
set_variable("pauseTriggers", "on");
