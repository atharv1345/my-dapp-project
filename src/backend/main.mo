import Time "mo:core/Time";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import List "mo:core/List";

actor {
  type Memory = {
    key : Text;
    value : Text;
  };

  type IdleChatLog = {
    timestamp : Time.Time;
    character1 : Text;
    character2 : Text;
    conversation : Text;
  };

  let memoryStore = Map.empty<Text, Text>();
  let idleChatLogs = List.empty<IdleChatLog>();

  public shared ({ caller }) func saveMemory(key : Text, value : Text) : async () {
    memoryStore.add(key, value);
  };

  public shared ({ caller }) func deleteMemory(key : Text) : async () {
    if (not memoryStore.containsKey(key)) {
      Runtime.trap("Memory with key " # key # " does not exist");
    };
    memoryStore.remove(key);
  };

  public query ({ caller }) func getAllMemories() : async [Memory] {
    memoryStore.entries().toArray().map(func((key, value)) { { key; value } });
  };

  public shared ({ caller }) func saveIdleChatLog(character1 : Text, character2 : Text, conversation : Text) : async () {
    let log : IdleChatLog = {
      timestamp = Time.now();
      character1;
      character2;
      conversation;
    };
    idleChatLogs.add(log);
  };

  public query ({ caller }) func getIdleChatLogs() : async [IdleChatLog] {
    idleChatLogs.toArray();
  };

  public shared ({ caller }) func clearIdleChatLogs() : async () {
    idleChatLogs.clear();
  };
};
