import { RouteLocation, RouteLocator } from "../src/index";

describe("Closed SRMP", () => {
  const point = { x: 10, y: 20 };

  it("discards fallback geometry while preserving the service diagnostic", async () => {
    const message = "Requested SRMP has been closed";
    const result = [
      {
        Route: "538",
        Srmp: 3.66,
        Arm: 0,
        ArmCalcReturnCode: 299,
        ArmCalcReturnMessage: message,
        RouteGeometry: point,
      },
      { Route: "538", Arm: 0, ArmCalcReturnCode: 0, RouteGeometry: point },
    ];
    spyOn(globalThis, "fetch").and.resolveTo(new Response(JSON.stringify(result)));

    const locations = await new RouteLocator().findRouteLocations({
      locations: result.map((value) => new RouteLocation(value)),
    });

    expect(locations.length).toBe(2);
    expect(locations[0].RouteGeometry).toBeNull();
    expect(locations[0].ArmCalcReturnCode).toBe(299);
    expect(locations[0].ArmCalcReturnMessage).toBe(message);
    expect(locations[1].RouteGeometry).toEqual(point);
  });

  it("discards a segment when its end milepost is closed", () => {
    const segment = new RouteLocation({
      Route: "538",
      ArmCalcEndReturnCode: 299,
      RouteGeometry: { paths: [[[0, 0], [1, 1]]] },
    });
    expect(segment.RouteGeometry).toBeNull();
  });
});
