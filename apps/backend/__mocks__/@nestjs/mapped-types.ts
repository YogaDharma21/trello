function PartialType(classRef) {
  return class extends classRef {
    constructor() {
      super();
    }
  };
}

function OmitType(classRef, keys) {
  return class extends classRef {
    constructor() {
      super();
    }
  };
}

function IntersectionType(classRef, other) {
  return class extends classRef {
    constructor() {
      super();
    }
  };
}

function PickType(classRef, keys) {
  return class extends classRef {
    constructor() {
      super();
    }
  };
}

module.exports = { PartialType, OmitType, IntersectionType, PickType };
